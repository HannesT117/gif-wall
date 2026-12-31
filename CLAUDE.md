# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
yarn dev      # Start development server at http://localhost:3000
yarn build    # Production build
yarn start    # Start production server
yarn lint     # Run ESLint
```

## Usage

Access the app with a search query: `http://localhost:3000?q=party`

Query parameters:
- `q` - Search term(s), comma-separated for multiple (required)
- `r` - Refresh interval in milliseconds (default: 5000)
- `rating` - Content rating: g, pg, pg-13 or r (default: `RATING`)

## Environment Setup

Copy `.env.template` to `.env` and configure:
- `API_KEY` - Giphy API key (required)
- `RATING` - Content rating (default: "pg")
- `API_LIMIT` - Max GIFs to fetch (default: 50)

## Architecture

This is a Next.js Pages Router app for displaying fullscreen rotating GIFs.

**Data flow:**
1. `getServerSideProps` in `pages/index.tsx` reads the query params and searches Giphy, so the first GIF is preloaded from the initial HTML
2. `lib/giphy.ts` returns the GIFs in random order, with a small file first
3. `useSlideshow` loads the next GIF in the background and shows it after the interval; GIFs that fail to load are skipped
4. When all GIFs were shown, the client fetches new ones from `/api/search`

**Key files:**
- `pages/index.tsx` - Main page; shows the search form or the slideshow
- `pages/api/search.ts` - Search endpoint for the client
- `lib/giphy.ts` - Giphy API access (server only, uses `API_KEY`)
- `lib/use-slideshow.ts` - Slideshow timing, preloading and refetching
- `components/` - Search form, slideshow and loader

**Dependencies:** ESLint stays on 9 and TypeScript on 6 until `eslint-config-next` supports newer major versions.
