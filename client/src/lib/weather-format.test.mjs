import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertWindSpeed,
  getWindDirectionFromBearing,
  formatStationTime,
  toWindKnots
} from './weather-format.ts';

test('wind conversion preserves km/h and rounds knots', () => {
  assert.equal(convertWindSpeed(0, 'kmh'), 0);
  assert.equal(convertWindSpeed(18.52, 'kt'), 10);
});

test('wind conversion passes missing readings through as null', () => {
  assert.equal(convertWindSpeed(null, 'kt'), null);
  assert.equal(convertWindSpeed(undefined, 'kmh'), null);
});

test('bearing buckets wrap north and preserve missing sentinel', () => {
  assert.equal(getWindDirectionFromBearing(0), 'N');
  assert.equal(getWindDirectionFromBearing(360), 'N');
  assert.equal(getWindDirectionFromBearing(90), 'E');
  assert.equal(getWindDirectionFromBearing(-1), '');
});

test('calm and missing readings remain distinct', () => {
  assert.equal(toWindKnots(0), 0);
  assert.equal(toWindKnots(undefined), null);
  assert.equal(toWindKnots(null), null);
});

test('station time follows Auckland daylight saving', () => {
  assert.equal(formatStationTime('2025-01-01T00:00:00Z'), '13:00');
  assert.equal(formatStationTime('2025-07-01T00:00:00Z'), '12:00');
});
