# Saaj · Block Party

[Open the 3D storefront](https://saaj-block-party.shivam-3127.chatgpt.site/) · [Shop the Look](https://saaj-block-party.shivam-3127.chatgpt.site/shop-the-look) · [Architecture](docs/architecture.md)

Saaj is an interactive storefront for kurtis and earrings. Drag a piece to turn it, scroll between scenes, or select a **+** to see the price and add it to the bag. The same catalog powers the 3D experience, product listings and checkout.

**Demo store.** The nine products use sample prices, sizes and stock. Styling photos are AI-generated. Checkout creates a demo order without collecting payment or arranging delivery.

## Run locally

Use Node.js 24 and npm. The project uses React, TypeScript, Vinext, Three.js and a Cloudflare Worker with D1.

```sh
git clone https://github.com/jatindevz/saaj-block-party.git
cd saaj-block-party
npm ci
npm run build
npm run db:local
npm run dev
```

Open [localhost on port 5173](http://127.0.0.1:5173/). The build generates the local Worker configuration that the database command uses. Use the development server for the test shopper sign-in. Subsequent sessions only need `npm run dev` unless the configuration or schema changes.

## Project structure

| Directory | Responsibility |
| --- | --- |
| [app](app) | Page routes, API endpoints and layout |
| [src/presentation](src/presentation) | React pages, shared components, session state, styles and 3D templates |
| [src/application](src/application) | Customer workflows and the repository interface |
| [src/domain](src/domain) | Catalog, matching, sizes, stock validation, delivery and totals |
| [src/infrastructure](src/infrastructure) | D1 queries, hosted identity, browser storage and HTTP requests |
| [public](public) | 3D scripts, model photos, textures, fonts and licenses |
| [drizzle](drizzle) | Database schema migrations |
| [tests](tests) | Unit and local integration tests |

## Checks

```sh
npm run check
```

This runs TypeScript checks, the unit suite and the production build. With the development server running, run `npm run test:integration` in another terminal. It checks routes, 3D assets, hotspot markup, pricing, stock, wishlists, repeated submissions and cancellation using the local test shopper.

## Development and hosting

- Edit [items.json](src/domain/items.json) for prices, measurements and stock. Clothing stock follows the size order in that file. Edit [catalog.ts](src/domain/catalog.ts) for pairings, search terms and display order.
- [Architecture](docs/architecture.md) explains the 3D renderer, Quick Add and data flow. [Image notes](docs/assets) describe the catalog and model assets.
- Local development needs no hosting credentials. Push to `main` to start [Storefront release](https://github.com/jatindevz/saaj-block-party/actions/workflows/storefront.yml). After the checks pass, a local Codex task publishes the current revision to the existing site. See the [release guide](docs/releases.md) for timing, recovery and verification.
- The optional Sites manifest is shown in [.openai/hosting.example.json](.openai/hosting.example.json). Keep the actual `.openai/hosting.json`, local database and credentials outside Git. A hosted deployment needs the D1 binding `DB` and a trusted identity provider. The local sign-in helper is for development only.
