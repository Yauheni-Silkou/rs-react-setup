# Decision log — Mini-shop (Task 3)

## 2026-12-26 — Decision Point 1: Global State Library

- **Did:** Selected the global state management library for the Mini-shop application.
- **Options considered:** Redux Toolkit vs. Zustand, weighed by boilerplate vs. structure, selective subscriptions for partial updates, immutability model, persistence/DevTools support, test isolation, and Task 4 query library pairing (`docs/state-management.md` → Theory & Questions to weigh).
- **Decision & justification:** Chose Zustand — "Zustand provides a minimal, hook-based store without requiring a top-level `<Provider>`, enables granular selector subscriptions so cart updates do not re-render unrelated product cards, includes built-in `persist` middleware for `localStorage`, and pairs cleanly with TanStack Query in Task 4."
- **Concepts explained:** Store subscription granularity, immutability models, and Task 4 library pairing (RTK Query vs. TanStack Query).
- **TODO:** Complete Decision Point 2 (Store shape & slices) before creating store files.

## 2026-12-26 — Decision Point 2: Store Shape & Slices

- **Did:** Defined the Zustand store architecture, cart item model, derived state strategy, and component selector boundaries.
- **Options considered:** Single combined sliced store vs. separate domain stores; normalized ID references vs. denormalized item snapshots; stored vs. selector-derived totals (`docs/state-management.md` → Zustand guide).
- **Decision & justification:** Chose two separate stores (`useProductsStore` and `useCartStore`), denormalized `CartItem` snapshots keyed by `id` (`Record<number, CartItem>`), and pure selector-derived totals — "Separating `useProductsStore` and `useCartStore` isolates async catalog fetch states from persisted cart state, storing denormalized item snapshots allows the cart summary to render accurate counts and totals immediately on reload before products finish fetching, and deriving totals via selectors prevents state synchronization bugs."
- **Concepts explained:** Server vs. client state separation, denormalized persistence snapshots, single source of truth via derived selectors, and primitive selector subscriptions (`state.items[id]?.quantity ?? 0`).
- **TODO:** Complete Decision Point 3 (Context vs. Store — Theme vs. Cart) and Decision Point 4 (Cart persistence approach) before writing implementation code.

## 2026-12-27 — Decision Point 3: Context vs. Store (Theme vs. Cart)

- **Did:** Established the state boundary between React Context for theme and Zustand for cart/products, including lazy theme initialization and `data-theme` DOM synchronization.
- **Options considered:** Theme in React Context + Cart in Zustand vs. both in Context vs. both in Zustand, weighed by update frequency, consumer breadth, selective subscription / re-render behavior, and DOM side-effect isolation (`docs/context-api.md` → Understanding Context API).
- **Decision & justification:** Chose React Context (`ThemeProvider` + `useTheme`) for theme and Zustand (`useCartStore`) for cart — "React Context lacks a selective subscription mechanism—whenever the context value changes, every consumer reading that context re-renders. Because theme toggles infrequently and intentionally affects the entire UI tree, Context is a clean, lightweight fit for theming. Conversely, cart state changes frequently; storing the cart in Context would force every product card and unrelated consumer to re-render on each cart update, whereas Zustand's granular selectors ensure only the affected card and cart summary update."
- **Concepts explained:** Context re-render propagation without selective subscriptions, `useMemo` value stabilization, and `useEffect`-isolated `data-theme` attribute syncing.
- **TODO:** Complete Decision Point 4 (Cart persistence approach), Decision Point 5 (Router), and Decision Point 6/7 (Unit & Playwright E2E testing strategy) before implementation.

## 2026-12-27 — Decision Point 4: Cart Persistence Approach

- **Did:** Selected the `localStorage` persistence strategy for `useCartStore` with partial state serialization and corrupt-data fallback.
- **Options considered:** Zustand `persist` middleware vs. manual store subscription / custom React hook, weighed by sync logic co-location, rehydration safety, and test isolation (`docs/state-management.md` → Zustand `persist` docs).
- **Decision & justification:** Chose Zustand `persist` middleware with `partialize: (state) => ({ items: state.items })` and safe storage validation — "Keeping persistence declarative inside `useCartStore` co-locates serialization directly within the store definition without manual `subscribe` or `useEffect` boilerplate, serializes only `items` via `partialize`, recovers safely from corrupted storage, and resets cleanly via `localStorage.clear()` and `useCartStore.setState` in Vitest."
- **Concepts explained:** `partialize` state filtering, defensive rehydration against malformed JSON, and store reset hygiene in unit tests.
- **TODO:** Complete Decision Points 6 & 7 (Unit & Playwright E2E testing strategy) before starting implementation.

## 2026-12-27 — Decision Point 5: Router Approach

- **Did:** Selected the client-side routing setup to support persistent cart summary across navigation.
- **Options considered:** React Router vs. TanStack Router vs. no router (local view state), weighed by Feature 4 cross-navigation persistence requirements, setup cost vs. prior familiarity, and stack pairing (`docs/router.md`).
- **Decision & justification:** Chose React Router (`react-router`) with `/` (Catalog) and `/cart` (Cart) routes inside a shared layout shell — "React Router provides real URL-based navigation (`/` and `/cart`) inside a shared layout, keeps feature folders clean without ad-hoc view-switching state, makes cart summary persistence across navigation explicit for users and Playwright E2E tests, and pairs cleanly with Zustand."
- **Concepts explained:** Shared layout routes (`<Outlet />`) for persistent header/cart flyout across route transitions.
- **TODO:** Complete Decision Points 6 & 7 (Unit & Playwright E2E testing strategy).

## 2026-12-28 — Decision Point 6: Unit & Integration Testing Strategy

- **Did:** Defined the Vitest and React Testing Library testing layers, API mocking approach, and store/storage reset hygiene.
- **Options considered:** Layered store unit tests + RTL component/context integration tests vs. component-only RTL tests, weighed by coverage targets, edge-case isolation, `fetch` stubbing, and test state reset (`docs/README.md` → Vitest & RTL links).
- **Decision & justification:** Chose layered Vitest + RTL tests covering `useCartStore` and `useProductsStore` directly alongside `ThemeProvider` and UI components with `globalThis.fetch` stubs and `beforeEach` resets — "Combining direct store unit tests with RTL component/context integration tests ensures edge cases and coverage thresholds (≥80% statements, ≥50% branches/functions/lines) are met cleanly, while `beforeEach` store/storage resets and `fetch` stubs guarantee fast, deterministic, isolated test runs."
- **Concepts explained:** Behavior-driven RTL queries, deterministic `fetch` stubbing, and `beforeEach` Zustand `setState` + `localStorage.clear()` isolation.
- **TODO:** Begin vertical-slice implementation starting with TypeScript domain types and Zustand stores (`useProductsStore`, `useCartStore`).

## 2026-12-28 — Decision Point 7: Playwright E2E Scope & Structure

- **Did:** Defined the Playwright end-to-end test journeys, network interception strategy, and spec organization in `e2e/`.
- **Options considered:** `page.route` API stubbing vs. live API requests; modular journey specs vs. a single monolithic spec file (`docs/README.md` → Playwright & Mock APIs links).
- **Decision & justification:** Chose `page.route`-mocked modular Playwright specs (`e2e/cart-flow.spec.ts` and `e2e/theme.spec.ts`) running headlessly against `pnpm build && pnpm preview` — "Stubbing the product API via `page.route` eliminates external network flakiness against the production preview build, splitting specs by user journey keeps E2E diagnostics focused, and role-based assertions verify real user-visible behavior across navigation and reloads."
- **Concepts explained:** Deterministic `page.route` network interception, production preview E2E execution (`pnpm build && pnpm preview`), and accessible role-based locators.
- **TODO:** Implement the app in small vertical slices, run `pnpm test`, `pnpm lint`, `pnpm format`, and `pnpm e2e`, and finalize the Feature 6 rationale.

## 2026-12-29 — Final Verification, Coverage & Deployment

- **Did:** Completed vertical-slice implementation of Mini-shop (`shared/`, `store/`, `features/theme/`, `features/catalog/`, `features/cart/`, `pages/`, `app/`), unit/integration tests (`Vitest + RTL`), Playwright E2E specs (`e2e/cart-flow.spec.ts`, `e2e/theme.spec.ts`), and GitHub Pages deployment with SPA fallback.
- **Verification & Coverage:**
  - `node scripts/verify-harness.mjs`, `pnpm lint`, `pnpm format`, and `pnpm build`: PASS (0 warnings, 0 errors).
  - `pnpm coverage`: PASS — Statements `93.15%` (≥ 80%), Branches `86.23%` (≥ 50%), Functions `98.71%` (≥ 50%), Lines `92.39%` (≥ 80%).
  - `pnpm exec playwright test`: PASS (headless Chromium against `pnpm build && pnpm preview`).
- **Deployment:** Deployed with `404.html` SPA fallback so direct navigation and reloads on `/cart` resolve cleanly.
