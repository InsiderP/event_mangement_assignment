import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore.js';

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney'
];

export function ProfilesPanel() {
  const { profiles, loadProfiles, addProfile, updateProfileTimezone } = useStore();
  const [name, setName] = useState('');

  useEffect(() => { loadProfiles(); }, [loadProfiles]);

  return (
    <div className="panel-container">
      <div className="form-row">
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <button onClick={async () => { 
          if (name.trim()) { 
            await addProfile(name.trim()); 
            setName(''); 
          } 
        }}>Create Profile</button>
      </div>

      <table>
        <thead>
          <tr>
            <th align="left">Name</th>
            
          </tr>
        </thead>
        <tbody>
          {profiles.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}