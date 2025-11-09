import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import { useStore } from '../store/useStore.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Kolkata'
];

export function EventsPanel() {
  const { profiles, loadProfiles, events, loadEvents, createEvent, updateEvent, selectedProfileId, setSelectedProfileId } = useStore();

  const [form, setForm] = useState({
    title: '',
    description: '',
    profileIds: [],
    timezone: 'UTC',
    startDateTime: '',
    endDateTime: ''
  });

  const [editingEvent, setEditingEvent] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    profileIds: [],
    timezone: 'UTC',
    startDateTime: '',
    endDateTime: ''
  });

  useEffect(() => { loadProfiles(); }, [loadProfiles]);
  useEffect(() => { loadEvents(); }, [selectedProfileId, loadEvents]);

  const selectedProfile = useMemo(() => profiles.find(p => p._id === selectedProfileId), [profiles, selectedProfileId]);

  function toLocal(dateIso, tz) {
    return dayjs.utc(dateIso).tz(tz).format('YYYY-MM-DD HH:mm');
  }

  function toDateTimeLocal(dateIso, tz) {
    return dayjs.utc(dateIso).tz(tz).format('YYYY-MM-DDTHH:mm');
  }

  function startEdit(event) {
    setEditingEvent(event._id);
    setEditForm({
      title: event.title,
      description: event.description || '',
      profileIds: event.profileIds?.map(String) || [],
      timezone: event.timezone || 'UTC',
      startDateTime: toDateTimeLocal(event.startUtc, event.timezone || 'UTC'),
      endDateTime: toDateTimeLocal(event.endUtc, event.timezone || 'UTC')
    });
  }

  function cancelEdit() {
    setEditingEvent(null);
    setEditForm({
      title: '',
      description: '',
      profileIds: [],
      timezone: 'UTC',
      startDateTime: '',
      endDateTime: ''
    });
  }

  async function handleUpdate(eventId) {
    if (!editForm.title || editForm.profileIds.length === 0 || !editForm.startDateTime || !editForm.endDateTime) {
      alert('Please fill in all required fields: Title, at least one Profile, Start Date/Time, and End Date/Time');
      return;
    }
    try {
      await updateEvent(eventId, {
        ...editForm,
        changedByProfileId: selectedProfileId
      });
      cancelEdit();
    } catch (error) {
      // Error already handled in store
    }
  }

  return (
    <div className="panel-container">
      <div className="form-row">
        <label>Viewing as:</label>
        <select value={selectedProfileId} onChange={(e) => setSelectedProfileId(e.target.value)}>
          <option value="">All</option>
          {profiles.map(p => <option key={p._id} value={p._id}>{p.name} ({p.timezone})</option>)}
        </select>
        {selectedProfile && <span>Timezone: <strong>{selectedProfile.timezone}</strong></span>}
      </div>

      <fieldset>
        <legend>Create Event</legend>
        <div className="form-grid">
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label>Profiles</label>
          <div className="checkbox-group">
            {profiles.map(p => (
              <label key={p._id} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.profileIds.includes(p._id)}
                  onChange={(e) => {
                    if (e.target.checked) setForm({ ...form, profileIds: [...form.profileIds, p._id] });
                    else setForm({ ...form, profileIds: form.profileIds.filter(id => id !== p._id) });
                  }}
                /> {p.name}
              </label>
            ))}
          </div>
          <label>Event Timezone</label>
          <select value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
            {COMMON_TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
          </select>
          <div className="form-row">
            <input type="datetime-local" value={form.startDateTime} onChange={(e) => setForm({ ...form, startDateTime: e.target.value })} />
            <input type="datetime-local" value={form.endDateTime} onChange={(e) => setForm({ ...form, endDateTime: e.target.value })} />
          </div>
          <button onClick={async () => {
            if (!form.title || form.profileIds.length === 0 || !form.startDateTime || !form.endDateTime) {
              alert('Please fill in all required fields: Title, at least one Profile, Start Date/Time, and End Date/Time');
              return;
            }
            try {
              await createEvent(form);
              setForm({ title: '', description: '', profileIds: [], timezone: form.timezone, startDateTime: '', endDateTime: '' });
            } catch (error) {
              // Error already handled in store
            }
          }}>Create</button>
        </div>
      </fieldset>

      <table>
        <thead>
          <tr>
            <th align="left">Title</th>
            <th align="left">Profiles</th>
            <th align="left">Start</th>
            <th align="left">End</th>
            <th align="left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                {selectedProfileId ? 'No events found for this profile.' : 'No events found. Create your first event above!'}
              </td>
            </tr>
          ) : (
            events.map(ev => {
              const eventProfiles = profiles.filter(p => ev.profileIds?.includes(p._id));
              const isEditing = editingEvent === ev._id;
              
              if (isEditing) {
                return (
                  <tr key={ev._id}>
                    <td colSpan="5">
                      <fieldset style={{ margin: 0, border: '2px solid #2563eb' }}>
                        <legend>Edit Event</legend>
                        <div className="form-grid">
                          <input 
                            placeholder="Title" 
                            value={editForm.title} 
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} 
                          />
                          <textarea 
                            placeholder="Description" 
                            value={editForm.description} 
                            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} 
                          />
                          <label>Profiles</label>
                          <div className="checkbox-group">
                            {profiles.map(p => {
                              const profileIdStr = String(p._id);
                              const isChecked = editForm.profileIds.some(id => String(id) === profileIdStr);
                              return (
                                <label key={p._id} className="checkbox-label">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setEditForm({ ...editForm, profileIds: [...editForm.profileIds, profileIdStr] });
                                      } else {
                                        setEditForm({ ...editForm, profileIds: editForm.profileIds.filter(id => String(id) !== profileIdStr) });
                                      }
                                    }}
                                  /> {p.name}
                                </label>
                              );
                            })}
                          </div>
                          <label>Event Timezone</label>
                          <select 
                            value={editForm.timezone} 
                            onChange={(e) => setEditForm({ ...editForm, timezone: e.target.value })} 
                          >
                            {COMMON_TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                          </select>
                          <div className="form-row">
                            <input 
                              type="datetime-local" 
                              value={editForm.startDateTime} 
                              onChange={(e) => setEditForm({ ...editForm, startDateTime: e.target.value })} 
                            />
                            <input 
                              type="datetime-local" 
                              value={editForm.endDateTime} 
                              onChange={(e) => setEditForm({ ...editForm, endDateTime: e.target.value })} 
                            />
                          </div>
                          <div className="form-row">
                            <button onClick={() => handleUpdate(ev._id)}>Save</button>
                            <button onClick={cancelEdit} style={{ background: '#6b7280' }}>Cancel</button>
                          </div>
                        </div>
                      </fieldset>
                    </td>
                  </tr>
                );
              }
              
              return (
                <tr key={ev._id}>
                  <td>{ev.title}</td>
                  <td>
                    {eventProfiles.length > 0 ? (
                      <span title={`${eventProfiles.length} user(s): ${eventProfiles.map(p => p.name).join(', ')}`}>
                        {eventProfiles.length} user{eventProfiles.length !== 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span>{ev.profileIds?.length || 0} user{ev.profileIds?.length !== 1 ? 's' : ''}</span>
                    )}
                  </td>
                  <td>{toLocal(ev.startUtc, selectedProfile?.timezone || 'UTC')}</td>
                  <td>{toLocal(ev.endUtc, selectedProfile?.timezone || 'UTC')}</td>
                  <td>
                    <button onClick={() => startEdit(ev)}>Edit</button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <details>
        <summary>Show raw logs per event</summary>
        <pre>{JSON.stringify(events.map(e => ({ id: e._id, logs: e.updateLogs })), null, 2)}</pre>
      </details>
    </div>
  );
}


