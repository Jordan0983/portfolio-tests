# portfolio-tests

Automated end-to-end tests for my portfolio site, [emmykay.netlify.app](https://emmykay.netlify.app), written with [Playwright](https://playwright.dev) and run in GitHub Actions on every push.

## What the tests check

- The home page responds with HTTP 200.
- The page has a title and a visible main heading.
- No JavaScript console errors on load.
- All images load.
- Internal links do not return error responses.
- No horizontal scroll on a phone-sized screen (375 px wide).
- Every form field has a label or accessible name.
- The contact form has validation rules. This test never clicks Submit, so it cannot send a message.

## Run it

```
npm install
npx playwright install chromium
npx playwright test
```

To test another site or a local copy, set `SITE_URL`:

```
SITE_URL=http://localhost:8080 npx playwright test
```

## CI

The workflow in `.github/workflows/playwright.yml` installs dependencies and a browser, runs the tests, and uploads the HTML report as an artifact.

Author: Emmanuel Kalu, [github.com/Jordan0983](https://github.com/Jordan0983)
