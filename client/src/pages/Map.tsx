import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import 'mapbox-gl/dist/mapbox-gl.css';

import SEO from '@/components/SEO';
import { MapControlButtons, MAP_OVERLAYS, MAP_VIEW_MODES } from '@/components/map';

import { useMapStore } from '@/store';
import { useIsMobile } from '@/hooks/useIsMobile';
import {
  useMapInstance,
  useMapControls,
  useStationMarkers,
  useWebcamMarkers,
  useSoundingMarkers,
  useSiteMarkers,
  useLandingMarkers
} from '@/hooks/map';

export default function Map() {
  const overlay = useMapStore((s) => s.overlay);
  const unit = useMapStore((s) => s.unit);
  const viewMode = useMapStore((s) => s.viewMode);
  const historyOffset = useMapStore((s) => s.historyOffset);
  const stationElevationFilter = useMapStore((s) => s.stationElevationFilter);
  const isHistoricData = historyOffset < 0;

  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const isMobile = useIsMobile();
  const isFullScreenDetail = isMobile && /^\/(stations|sites|landings)\//.test(pathname);

  // only move focus back to the map controls when the detail view was closed with the keyboard
  const usingKeyboard = useRef(false);
  useEffect(() => {
    const onKeyDown = () => (usingKeyboard.current = true);
    const onPointerDown = () => (usingKeyboard.current = false);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, []);

  useEffect(() => {
    const returningFromDetail =
      pathname === '/' &&
      /^\/(stations|sites|landings|webcams|soundings)\//.test(previousPath.current);
    previousPath.current = pathname;
    if (!returningFromDetail || !usingKeyboard.current) return;
    const frame = requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>('[data-map-focus-target]:not(:disabled)')
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const mapContainer = useRef<HTMLDivElement>(null);

  const { map, isLoaded, showGustLabels, triggerGeolocate, flyTo } = useMapInstance({
    containerRef: mapContainer
  });

  const {
    renderHistoricalData,
    renderCurrentData,
    setInteractive: setStationMarkersInteractive
  } = useStationMarkers({
    map,
    isMapLoaded: isLoaded,
    isHistoricData,
    unit,
    isVisible: viewMode === MAP_VIEW_MODES.STATIONS,
    showGustLabels
  });

  useWebcamMarkers({
    map,
    isMapLoaded: isLoaded,
    isVisible: overlay === MAP_OVERLAYS.WEBCAMS
  });

  useSoundingMarkers({
    map,
    isMapLoaded: isLoaded,
    isVisible: overlay === MAP_OVERLAYS.SOUNDINGS,
    isHistoricData
  });

  const { setTransparent: setLandingTransparent } = useLandingMarkers({
    map,
    isMapLoaded: isLoaded,
    isVisible: viewMode === MAP_VIEW_MODES.SITES
  });

  const { setWindDirectionFilter: setSiteDirectionFilter } = useSiteMarkers({
    map,
    isMapLoaded: isLoaded,
    isVisible: viewMode === MAP_VIEW_MODES.SITES
  });

  const handlers = useMapControls({
    map,
    triggerGeolocate,
    flyTo,
    setLandingTransparent,
    setStationMarkersInteractive,
    setSiteDirectionFilter,
    renderHistoricalData,
    renderCurrentData
  });

  // Filter markers by elevation
  useEffect(() => {
    if (!mapContainer.current) return;
    const markers = mapContainer.current.querySelectorAll('div.marker');
    const [minElev, maxElev] = stationElevationFilter;
    for (const m of markers) {
      const elevation = Number((m as HTMLElement).dataset.elevation);
      if (!isNaN(elevation)) {
        m.classList.toggle('hidden', elevation < minElev || elevation > maxElev);
      }
    }
  }, [stationElevationFilter]);

  return (
    <div className="fixed inset-0 flex flex-col">
      <SEO
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Zephyr',
          url: 'https://www.zephyrapp.nz',
          description:
            'Weather station aggregator built for free flying and wind sports in New Zealand. Browse live wind and weather data from stations across the country on an interactive map.',
          applicationCategory: 'WeatherApplication',
          operatingSystem: 'Any',
          areaServed: {
            '@type': 'Country',
            name: 'New Zealand'
          }
        }}
      />

      {/* Red border overlay when in history mode */}
      {isHistoricData && (
        <div className="absolute inset-0 border-4 border-red-500 pointer-events-none z-40" />
      )}

      <div className="contents" inert={isFullScreenDetail}>
        <MapControlButtons {...handlers} />
        <div ref={mapContainer} className="w-full h-full" />
      </div>
      <Outlet />
    </div>
  );
}
