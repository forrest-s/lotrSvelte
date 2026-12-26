# Lord of the Rings Characters

Every character of The Lord of the Rings as a book on a shelf. Search by name, filter by race or first letter, and open a book to read about its character. Data comes from [The One API](https://the-one-api.dev/).

Built with SvelteKit and hosted on Vercel.

## Development

Requires Node 22.17 or newer.

1. `npm install`
2. Copy `.env.example` to `.env` and add a free [API key](https://the-one-api.dev/sign-up)
3. `npm run dev`

Every page is prerendered: `npm run build` downloads the data once, and visitors never call the API. New data appears after the next deploy. `LOTR_KEY` must be set wherever the site is built.

The API allows 100 requests per 10 minutes, shared by everyone who uses it, so it is sometimes busy. A copy of the last download is kept in `node_modules/.cache/lotr`. Development uses it for a day, and builds fall back to it. Without a copy, the first run waits for the limit to reset. Delete the folder to download again.

## Monthly rebuild

`.github/workflows/monthly-rebuild.yml` redeploys the site on the 1st of each month. If the build fails, the live site stays as it was. To set it up:

1. In Vercel, open the project's Settings → Git → Deploy Hooks and create a hook for `main`.
2. In GitHub, open the repository's Settings → Secrets and variables → Actions and save the hook's address as `VERCEL_DEPLOY_HOOK`. Keep it private: anyone who has it can start a deploy.

It runs only once the file is on `main`. GitHub turns off scheduled jobs in public repositories after 60 days without activity; turn it back on from the Actions tab.

## Images

`npm run images` redraws the wood, leather and parchment textures, and draws the homeland maps and the map of all Middle-earth from `src/lib/images/MapSvg.svg`. Homelands are listed in `src/lib/places.js`.

The colour, emblem, page border and first letter of each race are set in `src/lib/races.css`, with the drawings in `src/lib/images/races`.

## Checks

- `npm run lint`
- `npm run test:unit`
- `npm run test:e2e` builds the site against a small mock API, so it needs no key. Run `npx playwright install chromium` first.
