# Lord of the Rings Characters

Browse the characters of The Lord of the Rings, with a dedicated area for the Fellowship and a filterable list of everyone else. Data comes from [The One API](https://the-one-api.dev/).

Built with SvelteKit and hosted on Vercel.

## Development

Requires Node 22.17 or newer.

1. `npm install`
2. Copy `.env.example` to `.env` and add a free [API key](https://the-one-api.dev/sign-up)
3. `npm run dev`

Every page is prerendered: `npm run build` downloads the data once, and visitors never call the API. Redeploy to pick up new data. `LOTR_KEY` must be set wherever the site is built.

## Checks

- `npm run lint`
- `npm run test:unit`
- `npm run test:e2e` builds the site against a small mock API, so it needs no key. Run `npx playwright install chromium` first.
