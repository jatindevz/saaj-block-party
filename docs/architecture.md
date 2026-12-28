# Storefront architecture

The project separates page rendering, shopping workflows, store rules and storage. The framework entry points in [app](../app) connect these pieces.

## Shopping from the 3D landing page

1. [The home route](../app/page.tsx) loads the [scene template](../src/presentation/templates/scene.html) and [styles](../src/presentation/styles/scene.css).
2. [Home](../src/presentation/pages/home.tsx) reads the product name and price from the catalog. It connects each plus button to the same [Quick Add panel](../src/presentation/components/purchase.tsx) used by product cards.
3. [main.js](../public/main.js) computes a pose once per frame. [studio.js](../public/studio.js) renders the objects. [hotspots.js](../public/hotspots.js) projects a point on each object into the button layer. Both renderers use the same poses, including the image fallback.
4. Keep the model order aligned across the template, poses and hotspot anchors. The sequence is In Bloom, left Petal Drop, right Petal Drop and Full Swing. Either earring adds a single pair.
5. [Session state](../src/presentation/state/session.tsx) validates the updated bag and uses [browser storage](../src/infrastructure/browser/storage.ts) to persist it. The standalone Shop the Look viewer shares the same bag key, `saaj:collection`.

The browser loads 3D modules and textures from stable paths under [public](../public). The separate [Shop the Look template](../src/presentation/templates/shop-the-look.html) uses [look.js](../public/look.js) for product selection, [model.js](../public/model.js) for styling photos and [turntable.js](../public/turntable.js) for the rotatable view.

## Checkout and customer data

```mermaid
flowchart TD
    UI[React pages and session state] --> Client[Browser API client]
    UI --> Local[Browser storage]
    Client --> Route[Customer API route]
    Route --> Auth[Hosted identity]
    Route --> Service[Customer workflows]
    Service --> Domain[Catalog and order rules]
    UI --> Domain
    Service --> Repo[CustomerRepository interface]
    D1[D1 adapter] -. implements .-> Repo
    D1 --> DB[(D1 database)]
```

- [Catalog](../src/domain/catalog.ts) and [order rules](../src/domain/orders.ts) have no React, browser or database dependencies. The client and server use the same product and delivery rules.
- The [customer API](../app/api/customer/route.ts) validates the request envelope, obtains the signed-in identity, injects the D1 adapter and maps the result to an HTTP response.
- The [application service](../src/application/customer.ts) checks the bag and recalculates totals. Guest previews return a validated order to the browser. Signed-in operations use the authenticated owner and the repository interface.
- The [D1 adapter](../src/infrastructure/d1/customer-repository.ts) owns the database queries. A unique owner and order ID allow repeated submissions to return the saved order. [Schema](../drizzle/0000_store.sql) defines the tables and index.

Bags and recent history stay on the current device. Guest orders and wishlists also stay in the browser. Signed-in customers can retrieve their wishlist and up to 100 recent demo orders from D1. Checkout keeps the sample address in page state.

## Changing the store

Run `npm test` after changing the domain or application layers. Run the local integration suite after changing routes, authentication, storage or database queries. When changing 3D behavior, test a tap, a drag, the transition showing both kurtis, keyboard activation and reduced-motion mode.

Connecting a real shop would require verified inventory and sizes, payment processing, fulfillment, shipping and returns. Any external host must supply trusted identity and strip incoming client-supplied identity headers before forwarding traffic.
