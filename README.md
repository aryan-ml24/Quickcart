# QuickCart - AI Future Store

QuickCart is a responsive e-commerce portfolio demo built with React. It showcases a product storefront, browser-persisted shopping flows, and a separate demo admin experience. The app uses mock data and does not process real purchases.

> "AI Future Store" is the project branding; the current demo does not include AI-powered features.

## Project overview

The active, portfolio-ready frontend is in `frontend/`. It runs independently in a browser using local demo data and `localStorage`.

The repository also contains an older root-level `src/` prototype and a `backend/` Express experiment. These are not used by the active frontend. The legacy API integration and dependency manifest need reconciliation before presenting or deploying the project as a full-stack app.

## Features

- Product catalog with product imagery, category and stock information, ratings, pricing, and quick view.
- Case-insensitive product search, category and price/rating/availability filters, and sorting.
- Browser-persisted cart and wishlist, with stock-aware quantities and demo coupons.
- Demo sign-up/login and profile editing; passwords are not persisted by the active frontend.
- Multi-step checkout, order history, and local demo order records.
- Separate demo admin sign-in and dashboard for product, inventory, order, and customer management.
- Dashboard summaries and CSS-based visualizations calculated from the browser's demo data.
- Responsive layouts designed for mobile, tablet, and desktop.

Authentication, checkout, orders, coupons, and dashboard data are demonstrations only. Frontend-only authentication is not production-secure. The online payment option is a non-transactional simulation; no payment details or real payments are processed.

## Technology

- React 19
- JavaScript
- Vite 6
- CSS
- Browser `localStorage`

## Run locally

Requirements: Node.js 18 or newer and npm.

```bash
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). No environment variables or backend service are required for the active frontend.

To create and preview a production build:

```bash
npm run build
npm run preview
```

## Screenshots to capture

No screenshots are included yet. Capture these from the running application using real browser screenshots; do not use mockups in place of product screenshots.

- [ ] Homepage: storefront hero and navigation.
- [ ] Product catalog: catalog with filters and product cards visible.
- [ ] Product details: open a product's quick-view panel.
- [ ] Shopping cart: show cart items and the order summary.
- [ ] Wishlist: show the wishlist view with saved products.
- [ ] Checkout: show a checkout step using clearly fictitious demo information.
- [ ] Order history: create a demo order first, then show its demo-labelled history entry.
- [ ] Admin dashboard: sign in through the demo admin screen and capture the overview.
- [ ] Mobile responsive view: capture the storefront or admin view at a narrow viewport (for example, 375px).

Use the browser's built-in screenshot feature or your operating system's screenshot tool after running `npm run dev`. Use only the bundled demo catalog and fictitious profile/address data; do not include personal data in screenshots. Add approved images under a folder such as `docs/screenshots/` and embed them here once captured.

## Deployment

The active frontend is a static Vite app. No backend, database, API key, or environment variable is required for its current demo experience. The Vite development configuration contains a local `/api` proxy for the legacy prototype, but the active `frontend/src` app does not call those APIs.

The admin view uses the `/admin` path. SPA fallback files are included for direct navigation and refresh on static hosts.

### Vercel

1. Import the GitHub repository after it has been initialized and pushed.
2. Set **Root Directory** to `frontend`.
3. Use `npm ci` for installation, `npm run build` for the build command, and `dist` for the output directory.
4. No environment variables are needed for the active frontend.

### Netlify

1. Connect the GitHub repository after it has been initialized and pushed.
2. Set the base directory to `frontend`, the build command to `npm run build`, and the publish directory to `dist`.
3. No environment variables are needed for the active frontend.

The Netlify `_redirects` rule and Vercel rewrite are configured in the frontend project to serve the SPA entry point for `/admin`.

## Legacy folders and safety notes

- The root `src/` prototype calls API endpoints that are not part of the active frontend.
- `backend/server.js` is an experimental, in-memory Express API with hard-coded mock account credentials. Its `backend/package.json` does not declare the Express/CORS dependencies imported by the server, and the legacy client/server contract has not been validated. These are demo values, not production credentials; remove or replace them before presenting the backend as public, usable authentication. Do not use this API for real accounts, personal data, orders, or production traffic.
- Demo customer/admin data is not production user data. Do not put real passwords, API keys, or personal information in source files or screenshots.
- No local `.env` or private-key files were found during this review. A real Git history could not be checked because this directory is not currently a Git repository.

## Portfolio summary

### Short description

QuickCart is a responsive React e-commerce demo with product discovery, local cart and wishlist flows, simulated checkout, and a data-driven admin dashboard.

### Detailed description

Built a React 19 and Vite storefront with combined product search, filters, sorting, quick view, and stock-aware catalog interactions. Added browser-persisted cart and wishlist features, demo coupons, customer profile flows, multi-step checkout, demo order history, and a separate admin workspace for product, inventory, order, and customer management. The project is frontend-only: data stays in the browser, and checkout does not make real payments.

### Challenges addressed

- Kept customer catalog, inventory, cart, wishlist, and order views consistent as demo data changes.
- Validated browser-stored data and handled unavailable or outdated product records.
- Built responsive customer and admin layouts, including horizontally scrollable management tables.
- Derived dashboard summaries and visualizations from local demo orders and products.

### Learning outcomes

- React state and form handling across multi-step user flows.
- Client-side persistence, input validation, and data normalization.
- Responsive CSS, accessible controls, and interactive admin tables.
- Clear separation between a browser-only demo and production authentication/payment systems.

## Copy for applications

### LinkedIn project entry

**Project:** QuickCart - AI Future Store  
**Skills:** React, JavaScript, Vite, CSS, Responsive Web Design, localStorage, Client-Side State Management  
**Description:** Built a responsive e-commerce portfolio demo featuring product search and filtering, sorting, product quick view, a local cart and wishlist, simulated multi-step checkout, demo order history, and a separate admin dashboard for catalog, inventory, order, and customer management. The project uses browser-local mock data and does not provide production authentication or payment processing.  
**GitHub:** [Add the repository URL after publishing]  
**Live demo:** [Add the deployed URL after deployment]

### Resume entry

**QuickCart - Responsive E-commerce Demo** | React 19, JavaScript, Vite, CSS, localStorage

- Built a responsive storefront with product search, combined filters and sorting, product quick view, and stock-aware catalog interactions.
- Implemented localStorage-backed cart and wishlist flows, demo coupons, multi-step checkout, and order history.
- Created a separate demo admin dashboard for product CRUD, inventory updates, order status management, customer records, and data-derived summaries.
- Verified responsive layouts from 320px to 1440px; checkout and payment remain simulations with no backend or payment gateway.

## Before public release

- Initialize a Git repository and review the staged file list before the first commit; do not commit `node_modules`, build output, real credentials, or personal data.
- Choose and add a license if you want others to reuse the project.
- Decide whether to remove/archive the legacy root `src/` and `backend/` prototype or repair and test their integration.
- Capture and review real screenshots, then add them to the README.
- Consider adding automated tests and a live demo only after validating the deployed build.
