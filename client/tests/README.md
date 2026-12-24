# Zephyr client regression tests

From `client/` with Node 24:

```sh
npm ci
npm test
npx playwright install --with-deps chromium
npm run test:e2e
```

The browser suite builds and previews the client with fixtures. It does not need Zephyr or Mapbox credentials. To use a locally installed Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path.
