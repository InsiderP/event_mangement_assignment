
import { Router } from 'express';
import { Event } from '../models/event.js';
import { Profile } from '../models/profile.js';
import { isEndAfterStart, toUtc } from '../utils/timezone.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { profileId } = req.query
    const query = profileId ? { profileIds: profileId } : {}
    const events = await Event.find(query).sort({ startUtc: 1 })
    res.json(events)
  } catch (e) {
    next(e)
  }
});


router.post('/', async (req, res, next) => {
  try {
    const { title, description, profileIds, timezone, startDateTime, endDateTime } = req.body

    if (!title) return res.status(400).json({ message: 'title is required' })
    if (!Array.isArray(profileIds) || profileIds.length === 0) {
      return res.status(400).json({ message: 'profileIds must be a non-empty array' })
    }
    const tz = timezone || 'UTC';
    const startUtc = toUtc(startDateTime, tz)
    const endUtc = toUtc(endDateTime, tz)
    if (!isEndAfterStart(startUtc, endUtc)) {
      return res.status(400).json({ message: 'end must be after start' })
    }

    const profiles = await Profile.find({ _id: { $in: profileIds } })
    if (profiles.length !== profileIds.length) {
      return res.status(400).json({ message: 'one or more profiles not found' })
    }

    const now = new Date();
    const created = await Event.create({
      title,
      description: description || '',
      profileIds,
      timezone: tz,
      startUtc,
      endUtc,
      createdAtUtc: now,
      updatedAtUtc: now
    })
    res.status(201).json(created)
  } catch (e) {
    next(e);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const { title, description, profileIds, timezone, startDateTime, endDateTime, changedByProfileId } = req.body
    const event = await Event.findById(req.params.id)
    if (!event) return res.status(404).json({ message: 'Event not found' })

    const previous = {
      title: event.title,
      description: event.description,
      profileIds: event.profileIds.map(String),
      timezone: event.timezone,
      startUtc: event.startUtc,
      endUtc: event.endUtc
    };

    const updates = {};
    if (typeof title === 'string') updates.title = title
    if (typeof description === 'string') updates.description = description
    if (Array.isArray(profileIds)) updates.profileIds = profileIds
    if (typeof timezone === 'string') updates.timezone = timezone
    if (startDateTime && (timezone || event.timezone)) updates.startUtc = toUtc(startDateTime, timezone || event.timezone)
    if (endDateTime && (timezone || event.timezone)) updates.endUtc = toUtc(endDateTime, timezone || event.timezone)

    if (updates.startUtc || updates.endUtc) {
      const startCheck = updates.startUtc || event.startUtc
      const endCheck = updates.endUtc || event.endUtc
      if (!isEndAfterStart(startCheck, endCheck)) {
        return res.status(400).json({ message: 'end must be after start' })
      }
    }

    if (updates.profileIds) {
      const profiles = await Profile.find({ _id: { $in: updates.profileIds } });
      if (profiles.length !== updates.profileIds.length) {
        return res.status(400).json({ message: 'one or more profiles not found' });
      }
    }

    Object.assign(event, updates, { updatedAtUtc: new Date() })


    await event.save()
    res.json(event)
  } catch (e) {
    next(e)
  }
});

export default router
