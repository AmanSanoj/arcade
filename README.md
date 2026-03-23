# Arcade

![OG Image](https://repo-og-generator.vercel.app/arcade?description=Collection%20of%20classic%20browser-based%20minigames%20built%20with%20SvelteKit.&scale=2)

A suite of interactive, browser-based games including Breakout, Snake, Pong, and more. This project provides a complete arcade experience configured with SvelteKit and optimized for Cloudflare Workers.

## Index
- [Features](#features)
- [Project Structure](#project-structure)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Credits & License](#credits--license)

## Features
- Multiple integrated games: Breakout, Clicker, Dash, Pong, Snake, and Space Shooter
- Fast client-rendered interactions powered by Svelte 5 and SvelteKit
- Type-safe components and state management utilizing TypeScript
- Responsive styling provided by Tailwind CSS
- Cloudflare Workers integration for edge deployment

## Project Structure
```text
.
├── src/
│   ├── lib/                  # Shared game logic and stores
│   ├── routes/               # SvelteKit pages
│   │   ├── breakout/         # Breakout game route
│   │   ├── clicker/          # Clicker game route
│   │   ├── dash/             # Dash game route
│   │   ├── pong/             # Pong game route
│   │   ├── snake/            # Snake game route
│   │   └── spaceshooter/     # Space Shooter game route
│   └── app.html              # Main HTML entry
├── static/                   # Static assets
├── svelte.config.js          # Svelte configuration
├── tsconfig.json             # TypeScript settings
└── wrangler.jsonc            # Cloudflare Workers config
```
The codebase uses a standard SvelteKit layout. Shared state and utilities are kept in `src/lib`, while the minigames are separated into individual routes under `src/routes`.

## Local Development
To launch the project locally, install dependencies and start the development server using Bun or NPM:

```sh
npm install
npm run dev
# or
bun install
bun run dev --open
```

## Deployment
The application relies on `@sveltejs/adapter-cloudflare` for native Cloudflare Workers deployment. To build the production version:

```sh
npm run build
```
Configuration for routing and deployment rules is defined in `wrangler.jsonc`.

## Credits & License
Created with the Svelte CLI. For details regarding project limits and usage, please refer to the repository license.
