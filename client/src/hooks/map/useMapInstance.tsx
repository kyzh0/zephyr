import { useCallback, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

import { getStoredValue, setStoredValue } from '@/components/map/map.utils';
import { GUST_LABEL_MIN_ZOOM } from '@/components/map/map.types';
import { useMapStore } from '@/store';

mapboxgl.accessToken = (
  Math.random() > 0.5
    ? import.meta.env.VITE_MAPBOX_GL_KEY
    : import.meta.env.VITE_MAPBOX_GL_KEY_BACKUP
) as string;

interface UseMapInstanceOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

interface UseMapInstanceReturn {
  map: React.RefObject<mapboxgl.Map | null>;
  isLoaded: boolean;
  showGustLabels: boolean;
  triggerGeolocate: () => Promise<void>;
  flyTo: (coordinates: [number, number], zoom?: number) => void;
}

export function useMapInstance({ containerRef }: UseMapInstanceOptions): UseMapInstanceReturn {
  const map = useRef<mapboxgl.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const [initialCamera] = useState(() => ({
    lon: getStoredValue('lon', 172.5),
    lat: getStoredValue('lat', -41),
    zoom: getStoredValue('zoom', window.innerWidth > 1000 ? 5.1 : 4.3)
  }));
  const [showGustLabels, setShowGustLabels] = useState(initialCamera.zoom >= GUST_LABEL_MIN_ZOOM);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    const initialStyle = useMapStore.getState().isSatellite
      ? 'mapbox://styles/mapbox/satellite-streets-v11'
      : 'mapbox://styles/mapbox/outdoors-v11';

    map.current = new mapboxgl.Map({
      container,
      style: initialStyle,
      center: [initialCamera.lon, initialCamera.lat],
      zoom: initialCamera.zoom,
      pitchWithRotate: false,
      touchPitch: false
    });

    map.current.dragRotate.disable();
    map.current.touchZoomRotate.disableRotation();

    map.current.on('load', () => {
      if (!map.current) return;
      map.current.resize();
      setIsLoaded(true);
    });

    let gustLabelsVisible = initialCamera.zoom >= GUST_LABEL_MIN_ZOOM;
    map.current.on('zoom', () => {
      if (!map.current) return;
      const visible = map.current.getZoom() >= GUST_LABEL_MIN_ZOOM;
      if (visible !== gustLabelsVisible) {
        gustLabelsVisible = visible;
        setShowGustLabels(visible);
      }
    });
    map.current.on('moveend', () => {
      if (!map.current) return;
      const center = map.current.getCenter();
      setStoredValue('lon', Number(center.lng.toFixed(4)));
      setStoredValue('lat', Number(center.lat.toFixed(4)));
      setStoredValue('zoom', Number(map.current.getZoom().toFixed(2)));
    });

    // Resize map when container dimensions change (e.g. flex layout settling)
    const ro = new ResizeObserver(() => map.current?.resize());
    ro.observe(container);

    return () => {
      ro.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, [containerRef, initialCamera]);

  const locationMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const locationMarkerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Trigger geolocation programmatically
  const triggerGeolocate = useCallback(async (): Promise<void> => {
    if (!map.current) return;

    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true
      });
    });

    const { longitude, latitude } = position.coords;

    map.current.flyTo({ center: [longitude, latitude], zoom: Math.max(map.current.getZoom(), 10) });

    // Remove any existing marker and pending timeout
    if (locationMarkerTimeoutRef.current) {
      clearTimeout(locationMarkerTimeoutRef.current);
      locationMarkerTimeoutRef.current = null;
    }
    locationMarkerRef.current?.remove();

    const el = document.createElement('div');
    el.style.cssText =
      'width:15px;height:15px;border-radius:50%;background:rgba(59,130,246);border:2px solid white;box-sizing:border-box;';

    locationMarkerRef.current = new mapboxgl.Marker({ element: el })
      .setLngLat([longitude, latitude])
      .addTo(map.current);

    locationMarkerTimeoutRef.current = setTimeout(() => {
      locationMarkerRef.current?.remove();
      locationMarkerRef.current = null;
      locationMarkerTimeoutRef.current = null;
    }, 60_000);
  }, []);

  const flyTo = useCallback((coordinates: [number, number], zoom?: number): void => {
    if (!map.current) return;
    map.current.flyTo({ center: coordinates, zoom: zoom ?? Math.max(map.current.getZoom(), 12) });
  }, []);

  return { map, isLoaded, showGustLabels, triggerGeolocate, flyTo };
}
