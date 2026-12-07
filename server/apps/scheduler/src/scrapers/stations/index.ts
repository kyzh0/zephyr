import { type StationAttrs, type WithId } from '@zephyr/shared';

import scrapeAttentisData from './types/attentis';
import scrapeAucklandCouncilData from './types/aucklandCouncil';
import scrapeCwuData from './types/cwu';
import scrapeCentrePortData from './types/centrePort';
import scrapeEnvdataData from './types/envdata';
import scrapeEnvirolapseData from './types/envirolapse';
import scrapeGreaterWellingtonData from './types/greaterWellington';
import scrapeGuildfordData from './types/guildford';
import scrapeHarvestData from './types/harvest';
import scrapeHbrcData from './types/hbrc';
import scrapeHolfuyData from './types/holfuy';
import scrapeHuttWeatherData from './types/huttWeather';
import scrapeLevinMacData from './types/levinMac';
import scrapeLpcData from './types/lpc';
import scrapeMetdataData from './types/metdata';
import scrapeMetserviceData from './types/metservice';
import scrapeMfhbData from './types/mfhb';
import scrapeMpycData from './types/mpyc';
import scrapeMrcData from './types/mrc';
import scrapeNavigatusData from './types/navigatus';
import scrapePortersData from './types/porters';
import scrapePortOtagoData from './types/portOtago';
import scrapePortNapierData from './types/portNapier';
import scrapePortNelsonData from './types/portNelson';
import scrapePredictWindData from './types/predictWind';
import scrapePrimePortData from './types/primePort';
import scrapePushData from './types/push';
import scrapeShpgData from './types/shpg';
import scrapeSofarOceanData from './types/sofarOcean';
import scrapeSouthPortData from './types/southPort';
import scrapeTempestData from './types/tempest';
import scrapeWainuiData from './types/wainui';
import scrapeWeatherLinkData from './types/weatherlink';
import scrapeWeatherProData from './types/weatherPro';
import scrapeWeatherUndergroundData from './types/weatherUnderground';
import scrapeWeatherstnData from './types/weatherstn';
import scrapeWhanganuiInletData from './types/whanganuiInlet';
import scrapeWindGuruData from './types/windGuru';
import scrapeWindicatorData from './types/windicator';
import scrapeWindyData from './types/windy';
import scrapeWowData from './types/wow';
import scrapeWswrData from './types/wswr';
import scrapeTclzData from './types/tclz';
import scrapeTdcData from './types/tdc';

export type StationScraper = (stations: WithId<StationAttrs>[]) => Promise<void>;

const scrapers = {
  attentis: scrapeAttentisData,
  ac: scrapeAucklandCouncilData,
  cwu: scrapeCwuData,
  cp: scrapeCentrePortData,
  envdata: scrapeEnvdataData,
  envirolapse: scrapeEnvirolapseData,
  gw: scrapeGreaterWellingtonData,
  guildford: scrapeGuildfordData,
  harvest: scrapeHarvestData,
  hbrc: scrapeHbrcData,
  holfuy: scrapeHolfuyData,
  hw: scrapeHuttWeatherData,
  levin: scrapeLevinMacData,
  lpc: scrapeLpcData,
  metdata: scrapeMetdataData,
  metservice: scrapeMetserviceData,
  mfhb: scrapeMfhbData,
  mpyc: scrapeMpycData,
  mrc: scrapeMrcData,
  napier: scrapePortNapierData,
  navigatus: scrapeNavigatusData,
  nelson: scrapePortNelsonData,
  porters: scrapePortersData,
  po: scrapePortOtagoData,
  pw: scrapePredictWindData,
  prime: scrapePrimePortData,
  push: scrapePushData,
  sfo: scrapeSofarOceanData,
  shpg: scrapeShpgData,
  sp: scrapeSouthPortData,
  tclz: scrapeTclzData,
  tdc: scrapeTdcData,
  tempest: scrapeTempestData,
  wainui: scrapeWainuiData,
  wl: scrapeWeatherLinkData,
  wp: scrapeWeatherProData,
  wu: scrapeWeatherUndergroundData,
  weatherstn: scrapeWeatherstnData,
  wi: scrapeWhanganuiInletData,
  windguru: scrapeWindGuruData,
  windicator: scrapeWindicatorData,
  windy: scrapeWindyData,
  wow: scrapeWowData,
  wswr: scrapeWswrData
} satisfies Record<string, StationScraper>;

export type StationScraperType = keyof typeof scrapers;

export default scrapers;
