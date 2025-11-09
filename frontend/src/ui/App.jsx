import React, { useState } from 'react';
import { ProfilesPanel } from './Profile.jsx';
import { EventsPanel } from './Events.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('profiles');

  return (
    <div>
      <header>
        <strong>Event Management</strong>
        <button 
          onClick={() => setActiveTab('profiles')}
          style={{ background: activeTab === 'profiles' ? '#1d4ed8' : '#2563eb' }}
        >
          Profiles
        </button>
        <button 
          onClick={() => setActiveTab('events')}
          style={{ background: activeTab === 'events' ? '#1d4ed8' : '#2563eb' }}
        >
          Events
        </button>
      </header>
      <main>
        {activeTab === 'profiles' ? <ProfilesPanel /> : <EventsPanel />}
      </main>
    </div>
  );
}
