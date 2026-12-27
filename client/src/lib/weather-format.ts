import { formatInTimeZone } from 'date-fns-tz';

import type { WindUnit } from '@/components/map/map.types';

/** Convert wind speed to the app's configured display unit. */
export function convertWindSpeed(speed: number, unit: WindUnit): number {
  return Math.round(unit === 'kt' ? speed / 1.852 : speed);
}

export function getWindDirectionFromBearing(bearing: number): string {
  if (bearing < 0) return '';
  if (bearing <= 11.25) return 'N';
  if (bearing <= 33.75) return 'NNE';
  if (bearing <= 56.25) return 'NE';
  if (bearing <= 78.75) return 'ENE';
  if (bearing <= 101.25) return 'E';
  if (bearing <= 123.75) return 'ESE';
  if (bearing <= 146.25) return 'SE';
  if (bearing <= 168.75) return 'SSE';
  if (bearing <= 191.25) return 'S';
  if (bearing <= 213.75) return 'SSW';
  if (bearing <= 236.25) return 'SW';
  if (bearing <= 258.75) return 'WSW';
  if (bearing <= 281.25) return 'W';
  if (bearing <= 303.75) return 'WNW';
  if (bearing <= 326.25) return 'NW';
  if (bearing <= 348.75) return 'NNW';
  return 'N';
}

export function formatStationTime(time: Date | string): string {
  return formatInTimeZone(new Date(time), 'Pacific/Auckland', 'HH:mm');
}

export function toWindKnots(speed: number | null | undefined): number | null {
  return speed == null ? null : convertWindSpeed(speed, 'kt');
}
