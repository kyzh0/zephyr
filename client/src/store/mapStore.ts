import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  ELEVATION_FILTER_MIN,
  ELEVATION_FILTER_MAX,
  MAP_OVERLAYS,
  MAP_VIEW_MODES,
  WIND_UNITS,
  type MapOverlay,
  type MapViewMode,
  type WindUnit
} from '@/components/map';


interface MapStore {
  // Persisted UI preferences
  overlay: MapOverlay;
  unit: WindUnit;
  viewMode: MapViewMode;
  minimizeRecents: boolean;
  minimizeFavourites: boolean;
  isSatellite: boolean;
  // Ephemeral session state
  historyOffset: number;
  stationElevationFilter: [number, number];
  selectedSiteDirection: number | null;
  // Actions
  setOverlay: (overlay: MapOverlay) => void;
  toggleWebcams: () => void;
  toggleSoundings: () => void;
  setUnit: (unit: WindUnit) => void;
  setViewMode: (mode: MapViewMode) => void;
  toggleMinimizeRecents: () => void;
  toggleMinimizeFavourites: () => void;
  setIsSatellite: (value: boolean) => void;
  setHistoryOffset: (offset: number) => void;
  setStationElevationFilter: (filter: [number, number]) => void;
  setSelectedSiteDirection: (bearing: number | null) => void;
}

export const useMapStore = create<MapStore>()(
  persist(
    (set, get) => ({
      overlay: null,
      unit: WIND_UNITS.KMH,
      viewMode: MAP_VIEW_MODES.STATIONS,
      minimizeRecents: true,
      minimizeFavourites: true,
      isSatellite: false,
      historyOffset: 0,
      stationElevationFilter: [ELEVATION_FILTER_MIN, ELEVATION_FILTER_MAX],
      selectedSiteDirection: null,
      setOverlay: (overlay) => set({ overlay }),
      toggleWebcams: () =>
        set({ overlay: get().overlay === MAP_OVERLAYS.WEBCAMS ? null : MAP_OVERLAYS.WEBCAMS }),
      toggleSoundings: () =>
        set({ overlay: get().overlay === MAP_OVERLAYS.SOUNDINGS ? null : MAP_OVERLAYS.SOUNDINGS }),
      setUnit: (unit) => set({ unit }),
      setViewMode: (viewMode) => set({ viewMode }),
      toggleMinimizeRecents: () =>
        set({ minimizeRecents: !get().minimizeRecents, minimizeFavourites: true }),
      toggleMinimizeFavourites: () =>
        set({ minimizeFavourites: !get().minimizeFavourites, minimizeRecents: true }),
      setIsSatellite: (isSatellite) => set({ isSatellite }),
      setHistoryOffset: (historyOffset) => set({ historyOffset }),
      setStationElevationFilter: (stationElevationFilter) => set({ stationElevationFilter }),
      setSelectedSiteDirection: (selectedSiteDirection) => set({ selectedSiteDirection })
    }),
    {
      name: 'zephyr-map',
      version: 1,
      partialize: (state) => ({
        overlay: state.overlay,
        unit: state.unit,
        viewMode: state.viewMode,
        minimizeRecents: state.minimizeRecents,
        minimizeFavourites: state.minimizeFavourites,
        isSatellite: state.isSatellite
      })
    }
  )
);
