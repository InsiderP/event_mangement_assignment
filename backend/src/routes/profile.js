import { Router } from 'express';
import { Profile } from '../models/profile.js';

const profilerouter = Router()

profilerouter.get('/', async (req, res, next) => {
  try {
    const profiles = await Profile.find({}).sort({ createdAt: -1 })
    res.json(profiles)
  } catch (e) {
    next(e)
  }
});

profilerouter.post('/', async (req, res, next) => {
  try {
    const { name} = req.body;
    if (!name) {
      return res.status(400).json({ message: 'name is required' })
    }
    const profile = await Profile.create({ name });
    res.status(201).json(profile);
  } catch (e) {
    next(e)
  }
});


export default profilerouter