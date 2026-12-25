import { expect, test } from '@playwright/test';

const station = {
  _id: 'fixture-station',
  name: 'Fixture Hill',
  type: 'harvest',
  location: { type: 'Point', coordinates: [172.5, -41] },
  elevation: 150,
  lastUpdate: '2026-12-24T00:00:00Z',
  isOffline: true
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'zephyr-app',
      JSON.stringify({ state: { welcomeDismissed: true }, version: 1 })
    );
  });
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname === 'zephyr-fixtures.invalid') {
      const json =
        url.pathname === '/stations'
          ? [station]
          : url.pathname === '/stations/fixture-station'
            ? station
            : [];
      return route.fulfill({ json });
    }
    if (url.hostname === 'api.mapbox.com' && url.pathname.startsWith('/styles/')) {
      return route.fulfill({ json: { version: 8, sources: {}, layers: [] } });
    }
    return route.abort();
  });
});

test('keyboard search announces results, opens details, and restores focus on close', async ({
  page
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search map', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const search = page.getByRole('combobox', { name: /search stations/i });
  await expect(search).toBeFocused();
  const enterQuery = (value) =>
    search.evaluate((input, text) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, text);
      input.dispatchEvent(new InputEvent('input', { bubbles: true, data: text }));
    }, value);
  await enterQuery('nothing matches 123');
  await expect(search).toHaveValue('nothing matches 123');
  await expect(
    page.locator('[aria-live=polite]').filter({ hasText: 'No results found.' })
  ).toHaveCount(1);
  await enterQuery('Fixture Hill');
  const stationOption = page.getByRole('option', { name: /Fixture Hill/ });
  await expect(stationOption).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(stationOption).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Fixture Hill' })).toBeAttached();
  await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
  await expect(trigger).toBeFocused();
});

test('a narrow direct link closes to the map, not unrelated browser history', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stations/fixture-station');
  const close = page.getByRole('button', { name: 'Close details and return to map' });
  await expect(close).toBeFocused();
  await close.press('Enter');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: 'Search map', exact: true })).toBeFocused();
});

test('Escape dismisses full-screen details on a narrow view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stations/fixture-station');
  await expect(page.getByRole('button', { name: 'Close details and return to map' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: 'Search map', exact: true })).toBeFocused();
});

test('cold map defers the station detail bundle and optional catalogues until needed', async ({
  page
}) => {
  const requests = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  const stationsResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/stations'
  );
  await page.goto('/');
  await stationsResponse;
  const trigger = page.getByRole('button', { name: 'Search map', exact: true });
  await expect(trigger).toBeVisible();
  expect(requests.some((path) => /^\/assets\/Station-/.test(path))).toBe(false);
  const optional = ['/sites', '/landings', '/webcams', '/soundings'];
  expect(requests.filter((path) => optional.includes(path))).toEqual([]);
  const catalogueResponses = optional.map((path) =>
    page.waitForResponse((response) => new URL(response.url()).pathname === path)
  );
  await trigger.press('Enter');
  await Promise.all(catalogueResponses);
});

test.describe('production service worker', () => {
  test.use({ serviceWorkers: 'allow' });

  test('installs the core and caches visited public route assets on demand', async ({
    page,
    context
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const cacheHas = (prefix) =>
      page.evaluate(async (pattern) => {
        const keys = await caches.keys();
        const requests = await Promise.all(
          keys.map(async (key) => (await caches.open(key)).keys())
        );
        return requests.flat().some((request) => new URL(request.url).pathname.startsWith(pattern));
      }, prefix);
    expect(await cacheHas('/assets/mapbox-')).toBe(true);
    expect(await cacheHas('/assets/HelpDialog-')).toBe(false);
    await page.getByRole('button', { name: 'Help', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect.poll(() => cacheHas('/assets/HelpDialog-')).toBe(true);
    await context.setOffline(true);
    try {
      await page.goto('/help');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.goto('/contact');
      await expect(page.getByRole('link', { name: 'Return to map' })).toBeVisible();
    } finally {
      await context.setOffline(false);
    }
  });
});
