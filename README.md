# CineVault

A responsive movie, TV and anime discovery catalogue powered by TMDB metadata.

## Run locally
1. Install Node.js.
2. Copy `.env.example` to `.env`.
3. Add your TMDB **API Key (v3)** to `.env` as `VITE_TMDB_API_KEY=...`.
4. Run `npm install` then `npm run dev`.

## Vercel
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add environment variable `VITE_TMDB_API_KEY` with your TMDB API Key (v3).

**Important:** This starter is a catalogue/discovery app, not a video streaming service. TMDB supplies metadata and artwork, not movie streams. The Vite environment variable is included in the browser build, so treat this as a private prototype. Before public release, move TMDB requests behind a server-side function and review TMDB attribution/usage requirements.
