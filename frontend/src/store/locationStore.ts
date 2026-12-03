import { create } from 'zustand';

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  locationLabel: string;
  permissionStatus: 'idle' | 'prompt' | 'granted' | 'denied' | 'unavailable';
  setLocation: (lat: number, lng: number, label: string) => void;
  setPermissionStatus: (status: LocationState['permissionStatus']) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  latitude: null,
  longitude: null,
  locationLabel: 'Tamil Nadu (Select location)',
  permissionStatus: 'idle',
  setLocation: (latitude, longitude, locationLabel) =>
    set({ latitude, longitude, locationLabel, permissionStatus: 'granted' }),
  setPermissionStatus: (permissionStatus) => set({ permissionStatus }),
  clearLocation: () =>
    set({
      latitude: null,
      longitude: null,
      locationLabel: 'Tamil Nadu (Select location)',
      permissionStatus: 'idle',
    }),
}));
