# CINEMAX

**ENTERTAINMENT WITHOUT LIMITS.**

A Telegram Mini App for Kenyan-dubbed movies, built for the @MoviesPlugKE community.

## Stack
- React + Vite frontend
- Telegram Mini Apps SDK
- Telegram Serverless backend and SQLite database
- Cloudflare R2 for private movie media (integration phase)
- Monetag Rewarded Popup for separate watch and download gates (integration phase)

## Development
```bash
npm install
npm run dev
npm run build
```

## Telegram Serverless
This repository is being structured for the official Telegram Serverless project layout. The Serverless CLI project must be linked to @cineemxxbot using the CLI Access token from BotFather. Do not commit that token.

Before deployment, run the official project setup and verify the generated SDK reference against the current Telegram documentation.

## Current status
- [x] Initial responsive CINEMAX interface
- [ ] Telegram membership verification
- [ ] Serverless endpoints and database migrations
- [ ] Movie catalogue and admin tools
- [ ] Private R2 media delivery
- [ ] Independent Monetag watch/download gates
