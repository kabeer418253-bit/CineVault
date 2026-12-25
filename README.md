# CineVault starter

A responsive movie and TV discovery catalogue using TMDB metadata.

## Run
1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Put your TMDB **API Key (v3 auth)** after `VITE_TMDB_API_KEY=`.
4. Run `npm run dev`.

This starter displays catalogue metadata, posters, search, details, and a browser-local watchlist. It does **not** provide movie or episode streams.

Important: Vite variables beginning with `VITE_` are included in the browser build and are visible to users. Use this only for a private prototype. Before any public deployment, move TMDB requests behind a server-side proxy and add appropriate access controls. Do not share your API key or Read Access Token in chat.

Use only authorized playback providers and links.
