import pLimit from 'p-limit';

import { httpClient, logger, type StationAttrs, type WithId } from '@zephyr/shared';
import processScrapedData from '../processScrapedData';
import { isTimestampFresh } from '@/lib/utils';

type WeatherstnReading = {
  timestamp: number; // unix seconds
  wind_avg: number | null; // km/h
  wind_gust: number | null; // km/h
  wind_angle: number | null;
  temperature: number | null;
};

type WeatherstnResponse = {
  ok?: boolean;
  readings?: WeatherstnReading[];
};

// externalId format: "<club subdomain>:<stnID>", e.g. "whgpc:1"
export default async function scrapeWeatherstnData(
  stations: WithId<StationAttrs>[]
): Promise<void> {
  const limit = pLimit(5);

  await Promise.allSettled(
    stations.map((station) =>
      limit(async () => {
        try {
          let windAverage: number | null = null;
          let windGust: number | null = null;
          let windBearing: number | null = null;
          let temperature: number | null = null;

          const [club, stnId] = station.externalId.split(':');

          const { data } = await httpClient.get<WeatherstnResponse>(
            `https://${club}.weatherstn.com/api/history?window=1800&stnID=${stnId}`
          );

          const latest = data?.readings?.reduce<WeatherstnReading | null>(
            (a, r) => (!a || r.timestamp > a.timestamp ? r : a),
            null
          );

          if (latest) {
            // skip stale data
            if (isTimestampFresh(latest.timestamp)) {
              windAverage = latest.wind_avg ?? null;
              windGust = latest.wind_gust ?? null;
              windBearing = latest.wind_angle ?? null;
              temperature = latest.temperature ?? null;
            } else {
              logger.warn(`weatherstn stale data - ${station.externalId}`, {
                service: 'station',
                type: 'weatherstn'
              });
            }
          }

          await processScrapedData(station, windAverage, windGust, windBearing, temperature);
        } catch {
          logger.warn(`weatherstn error - ${station.externalId}`, {
            service: 'station',
            type: 'weatherstn'
          });
          await processScrapedData(station, null, null, null, null, true);
        }
      })
    )
  );
}
