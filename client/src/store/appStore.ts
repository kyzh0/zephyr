import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { SPORTS, type SportType, type Favourite } from '@/components/map';

const MAX_RECENT_STATIONS = 5;

interface RecentStation {
  id: string;
  name: string;
  viewedAt: number;
}

interface AppStore {
  flyingMode: boolean;
  sport: SportType;
  welcomeDismissed: boolean;
  recentStations: RecentStation[];
  favourites: Favourite[];
  toggleFlyingMode: () => void;
  setSport: (sport: SportType) => void;
  setWelcomeDismissed: (value: boolean) => void;
  addRecentStation: (id: string, name: string) => void;
  addFavourite: (id: string, name: string, lat: number, lng: number, zoom: number) => void;
  removeFavourite: (id: string) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      flyingMode: false,
      sport: SPORTS.PARAGLIDING,
      welcomeDismissed: false,
      recentStations: [],
      favourites: [],
      toggleFlyingMode: () => set({ flyingMode: !get().flyingMode }),
      setSport: (sport) => set({ sport }),
      setWelcomeDismissed: (welcomeDismissed) => set({ welcomeDismissed }),
      addRecentStation: (id, name) => {
        const filtered = get().recentStations.filter((s) => s.id !== id);
        set({
          recentStations: [{ id, name, viewedAt: Date.now() }, ...filtered].slice(
            0,
            MAX_RECENT_STATIONS
          )
        });
      },
      addFavourite: (id, name, lat, lng, zoom) => {
        set({
          favourites: [...get().favourites, { id, name, lat, lng, zoom }]
        });
      },
      removeFavourite: (id: string) => {
        set({
          favourites: get().favourites.filter((s) => s.id !== id)
        });
      }
    }),
    {
      name: 'zephyr-app',
      version: 1,
      partialize: (state) => ({
        flyingMode: state.flyingMode,
        sport: state.sport,
        welcomeDismissed: state.welcomeDismissed,
        recentStations: state.recentStations,
        favourites: state.favourites
      })
    }
  )
);
