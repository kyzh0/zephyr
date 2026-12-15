import { fromZonedTime } from 'date-fns-tz';
import { parse, subDays } from 'date-fns';

import { httpClient, logger, type StationAttrs, type WithId } from '@zephyr/shared';
import processScrapedData from '../processScrapedData';
import { isTimestampFresh } from '@/lib/utils';

const URL = 'https://witswap.napierport.co.nz/';
const WIND_COLUMN = 'Spur';
const TIMEZONE = 'Pacific/Auckland';

type WindReadings = {
  time: string | null; // HH:mm, NZ local
  speed: number | null; // kn
  gust: number | null; // kn
  direction: number | null;
};

function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toNumber(value: string | undefined): number | null {
  if (value == null || value.trim() === '') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

// Reads one station's column from the wind table
function parseWindColumn(html: string, column: string): WindReadings | null {
  const section = html.match(
    /<section[^>]*aria-labelledby="readings-wind"[^>]*>([\s\S]*?)<\/section>/
  )?.[1];
  if (!section) {
    return null;
  }

  // value cells line up with <th scope="col"> headers (the blank label corner is a <td>)
  const headers = [...section.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map((m) => m[1]);
  const index = headers.findIndex((h) => stripTags(h).startsWith(column));
  if (index === -1) {
    return null;
  }

  const rows = new Map<string, string[]>();
  for (const row of section.matchAll(/<tr>\s*<th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)) {
    const label = stripTags(row[1].replace(/<span class="(?:unit|note)">[\s\S]*?<\/span>/g, ''));
    rows.set(
      label,
      [...row[2].matchAll(/<td class="value">([^<]*)<\/td>/g)].map((m) => m[1].trim())
    );
  }

  return {
    time: headers[index].match(/<span class="time">(\d{1,2}:\d{2})<\/span>/)?.[1] ?? null,
    speed: toNumber(rows.get('Speed')?.[index]),
    gust: toNumber(rows.get('Max gust')?.[index]),
    direction: toNumber(rows.get('Direction')?.[index])
  };
}

// Column time has no date, so take it from the page's report time (rolling back a day across midnight)
function getReadingTimestamp(html: string, time: string | null): Date | null {
  const reportedAt = html.match(/<time\s+datetime="(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})"/);
  if (!reportedAt || !time) {
    return null;
  }

  const [, day, reportTime] = reportedAt;
  const report = fromZonedTime(
    parse(`${day} ${reportTime}`, 'yyyy-MM-dd HH:mm:ss', new Date()),
    TIMEZONE
  );
  let reading = fromZonedTime(parse(`${day} ${time}`, 'yyyy-MM-dd H:mm', new Date()), TIMEZONE);
  if (reading.getTime() > report.getTime() + 5 * 60 * 1000) {
    reading = subDays(reading, 1);
  }

  return reading;
}

export default async function scrapePortNapierData(
  stations: WithId<StationAttrs>[]
): Promise<void> {
  const station = stations[0];
  if (!station) {
    return;
  }

  try {
    let windAverage: number | null = null;
    let windGust: number | null = null;
    let windBearing: number | null = null;
    const temperature: number | null = null;

    const { data } = await httpClient.get<string>(URL, { responseType: 'text' });

    const wind = parseWindColumn(data, WIND_COLUMN);
    if (!wind) {
      throw new Error('wind table not found');
    }

    if (isTimestampFresh(getReadingTimestamp(data, wind.time))) {
      windAverage = wind.speed == null ? null : Math.round(wind.speed * 1.852 * 100) / 100; // kt -> km/h
      windGust = wind.gust == null ? null : Math.round(wind.gust * 1.852 * 100) / 100; // kt -> km/h
      windBearing = wind.direction;
    } else {
      logger.warn('portNapier stale data', { service: 'station', type: 'napier' });
    }

    await processScrapedData(station, windAverage, windGust, windBearing, temperature);
  } catch {
    logger.warn('portNapier error', { service: 'station', type: 'napier' });

    await processScrapedData(station, null, null, null, null, true);
  }
}
