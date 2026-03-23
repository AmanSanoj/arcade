![OG Image](https://repo-og-generator.vercel.app/arcade?description=A%20suite%20of%20interactive%2C%20browser-based%20games%20configured%20with%20SvelteKit%20and%20optimized%20for%20Cloudflare%20Workers.&scale=2)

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
├── .gitignore
├── .npmrc
├── .prettierignore
├── .prettierrc
├── .vscode
│   └── settings.json
├── README.md
├── bun.lock
├── eslint.config.js
├── package-lock.json
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   ├── assets
│   │   │   └── favicon.svg
│   │   ├── games.ts
│   │   ├── index.ts
│   │   └── stores.js
│   ├── routes
│   │   ├── +layout.svelte
│   │   ├── +page.svelte
│   │   ├── breakout
│   │   │   ├── +page.js
│   │   │   └── +page.svelte
│   │   ├── clicker
│   │   │   ├── +page.js
│   │   │   └── +page.svelte
│   │   ├── dash
│   │   │   ├── +page.js
│   │   │   └── +page.svelte
│   │   ├── games
│   │   │   └── +page.svelte
│   │   ├── layout.css
│   │   ├── pong
│   │   │   └── +page.svelte
│   │   ├── snake
│   │   │   ├── +page.js
│   │   │   └── +page.svelte
│   │   └── spaceshooter
│   │       └── +page.svelte
│   └── worker-configuration.d.ts
├── static
│   └── .assetsignore
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── wrangler.jsonc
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
