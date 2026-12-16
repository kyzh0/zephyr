import pLimit from 'p-limit';

import { httpClient, logger, type StationAttrs, type WithId } from '@zephyr/shared';
import processScrapedData from '../processScrapedData';
import { isTimestampFresh } from '@/lib/utils';

type GraphResponse = {
  seriesData?: { uuid: number; data: (number | null)[]; seriesType: string }[];
  latestData?: { lastUpdatedTimestamp: number }[];
};

function toKmh(kt: number | null | undefined): number | null {
  return kt == null || !Number.isFinite(kt) ? null : Math.round(kt * 1.852 * 100) / 100;
}

// "latest" graphs have no series names: two gauges (wind avg, then gust) and one dial (direction)
function parseLatestGraph(data: GraphResponse): {
  windAverage: number | null;
  windGust: number | null;
  windBearing: number | null;
  timestamp: number | null;
} {
  const series = data.seriesData ?? [];
  const gauges = series.filter((s) => s.seriesType === 'gauge').map((s) => s.data?.[0]);
  const dir = series.find((s) => s.seriesType === 'dial')?.data?.[0];

  return {
    windAverage: toKmh(gauges[0]),
    windGust: toKmh(gauges[1]),
    windBearing: dir != null && Number.isFinite(dir) ? dir : null,
    timestamp: data.latestData?.[0]?.lastUpdatedTimestamp ?? null
  };
}

export default async function scrapePortOtagoData(stations: WithId<StationAttrs>[]): Promise<void> {
  const limit = pLimit(5);

  await Promise.allSettled(
    stations.map((station) =>
      limit(async () => {
        try {
          let windAverage: number | null = null;
          let windGust: number | null = null;
          let windBearing: number | null = null;
          const temperature: number | null = null;

          // externalId is the id of the "latest" gauge graph
          const { data } = await httpClient.get<GraphResponse>(
            `https://dvp.portotago.co.nz/dvp/graphs/${station.externalId}/data/`
          );

          const parsed = parseLatestGraph(data);
          if (isTimestampFresh(parsed.timestamp)) {
            ({ windAverage, windGust, windBearing } = parsed);
          } else {
            logger.warn(`port otago stale data - ${station.externalId}`, {
              service: 'station',
              type: 'po'
            });
          }

          await processScrapedData(station, windAverage, windGust, windBearing, temperature);
        } catch {
          logger.warn(`port otago error - ${station.externalId}`, {
            service: 'station',
            type: 'po'
          });

          await processScrapedData(station, null, null, null, null, true);
        }
      })
    )
  );
}
