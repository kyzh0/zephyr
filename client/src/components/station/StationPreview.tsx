import React from 'react';
import { useNavigate } from 'react-router';

import { convertWindSpeed } from '@/lib/weather-format';
import DirectionArrow from '@/components/ui/DirectionArrow';

import { useStationTrend } from '@/hooks';
import { getTextColor, getWindColorForSport } from '@/lib/utils';
import { getWindDirectionFromBearing } from '@/lib/weather-format';
import type { Station } from '@/models/station.model';
import { useAppStore, useMapStore } from '@/store';
import { WindTrendSparkline } from './WindTrendSparkline';

export const StationPreview: React.FC<{
  data: Station;
  distance: number | undefined;
  showTrend?: boolean;
}> = ({ data, distance, showTrend = false }) => {
  const navigate = useNavigate();
  const sport = useAppStore((s) => s.sport);
  const unit = useMapStore((s) => s.unit);
  const { data: trendData } = useStationTrend(data, showTrend);

  const color = getWindColorForSport(data.currentAverage ?? 0, sport);

  return (
    <button
      type="button"
      key={data._id}
      onClick={() => {
        navigate(`/stations/${data._id}`);
      }}
      className="relative overflow-hidden rounded-lg p-2 text-center transition-colors hover:opacity-80 cursor-pointer"
      style={{
        backgroundColor: color,
        color: getTextColor(color)
      }}
    >
      {showTrend && <WindTrendSparkline data={trendData} />}
      <div className="relative">
        <p className="truncate text-sm">
          {data.name} ({data.elevation} m)
        </p>
        <p className="text-lg font-medium">
          {data.currentAverage == null ? '-' : convertWindSpeed(data.currentAverage, unit)}
          {' | '}
          {data.currentGust == null ? '-' : convertWindSpeed(data.currentGust, unit)}
        </p>
        <div className="flex justify-center gap-2">
          {data.currentBearing == null ? (
            '-'
          ) : (
            <div className="flex items-center justify-center">
              <DirectionArrow
                className="h-4 w-4"
                style={{
                  transform: `rotate(${Math.round(180 + data.currentBearing)}deg)`
                }}
              />
            </div>
          )}
          <p className="text-sm">{getWindDirectionFromBearing(data.currentBearing ?? -1)}</p>
        </div>
        {distance && <p className="text-xs">{(distance / 1000).toFixed(1)} km away</p>}
      </div>
    </button>
  );
};
