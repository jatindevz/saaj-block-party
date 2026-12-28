# Saaj · Block Party

The homepage opens with the original three interactive scenes. Shoppers can scroll, drag the garment, pause motion or jump straight to the catalog from the header. The plus buttons follow each piece. Hover or focus for the price, then tap or press Enter to choose a kurti size or add a pair of earrings. Closing Quick add keeps the current scene in place. Shop the Look connects each outfit to the bag. Product pages open the selected piece directly in the 3D viewer.

## Local setup

Use Node 24 and npm. The project uses Vinext, React and a Cloudflare Worker with D1. Run these commands from the source directory on a clean checkout.

    npm ci
    npm run build
    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_store.sql
    npm run dev

Open [Saaj locally](http://127.0.0.1:5173/). The local sign-in helper provides a test shopper. Run the smoke tests against that local development server in a second terminal.

    node scripts/check-store.mjs

The tests create and cancel a local sample order. Hosted identity comes from Sites. Keep the development sign-in plugin limited to local preview.

## Where to edit

- The original animation, poses, lights and geometry live in public/main.js and public/studio.js. The scene markup and styles live in lib/legacy/scene.html and app/scene.css.
- Catalog entries, INR prices, sample measurements and stock come from lib/items.json. The size arrays run from XS through XXL. Descriptions, display order, pairings and sample delivery rates live in lib/store.ts.
- Shop the Look uses lib/legacy/shop-the-look.html and public/look.js. Its static photos and matching portraits use anchors in public/model.js.
- Storefront, browsing, checkout and account screens live in app. The order validation and signed-in wishlist API lives in app/api/customer/route.ts. Apply future database changes as additional ordered migrations in drizzle.
- Commissioned product photography should replace the AI styling previews before commercial launch. Clothing prints, measurements and earring scale are illustrative.

## Demo boundary

This is a single-brand shopping preview. The nine sample products have illustrative prices and stock. Guest orders and favourites stay in the browser. Signed-in demo orders and wishlists persist in D1. Your bag and recent history stay on the current device. The preview keeps the latest 100 orders in the customer view.

No real payment, fulfillment, stock reservation, shipping quote or return is created. The sample address stays in the checkout component. Before taking real orders, confirm product data and store policies, connect a merchant payment provider with verified payment events, implement shared inventory reservation, and add fulfillment, tracking, returns and customer service workflows.
