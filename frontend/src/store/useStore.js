import { create } from 'zustand';

const api = {
  async getProfiles() {
    const res = await fetch('/api/profiles');
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to fetch profiles: ${error}`);
    }
    return res.json();
  },
  async createProfile(payload) {
    const res = await fetch('/api/profiles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to create profile: ${error}`);
    }
    return res.json();
  },

  async getEvents(profileId) {
    const qs = profileId ? `?profileId=${profileId}` : '';
    const res = await fetch(`/api/events${qs}`);
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to fetch events: ${error}`);
    }
    return res.json();
  },
  async createEvent(payload) {
    const res = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to create event: ${error}`);
    }
    return res.json();
  },
  async updateEvent(id, payload) {
    const res = await fetch(`/api/events/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to update event: ${error}`);
    }
    return res.json();
  }
};

export const useStore = create((set, get) => ({
  profiles: [],
  events: [],
  selectedProfileId: '',

  loadProfiles: async () => {
    try {
      const data = await api.getProfiles();
      set({ profiles: data });
    } catch (error) {
      console.error('Failed to load profiles:', error);
      alert(`Error: ${error.message}`);
    }
  },
  addProfile: async (name) => {
    try {
      const created = await api.createProfile({ name });
      set({ profiles: [created, ...get().profiles] });
    } catch (error) {
      console.error('Failed to create profile:', error);
      alert(`Error: ${error.message}`);
      throw error;
    }
  },


  setSelectedProfileId: (id) => set({ selectedProfileId: id }),
  loadEvents: async () => {
    try {
      const profileId = get().selectedProfileId;
      const data = await api.getEvents(profileId);
      set({ events: data });
    } catch (error) {
      console.error('Failed to load events:', error);
      alert(`Error: ${error.message}`);
    }
  },
  createEvent: async (payload) => {
    try {
      const created = await api.createEvent(payload);
      await get().loadEvents();
    } catch (error) {
      console.error('Failed to create event:', error);
      alert(`Error: ${error.message}`);
      throw error;
    }
  },
  updateEvent: async (id, payload) => {
    try {
      const updated = await api.updateEvent(id, payload);
      set({ events: get().events.map(e => e._id === id ? updated : e) });
      await get().loadEvents(); 
    } catch (error) {
      console.error('Failed to update event:', error);
      alert(`Error: ${error.message}`);
    }
  }
}))