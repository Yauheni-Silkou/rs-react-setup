# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Session 1: Project Setup & Architectural Decisions

- **Working Branch:** `routing_<your-github-login>` (branched from `routing`)
- **Session Scope:** Harness verification (`node scripts/verify-harness.mjs`), architectural decision alignment, and baseline project setup.

### Decision Point 1: Routing Library — React Router

- **Choice:** React Router (`react-router`)
- **Context:** Implementing client-side routing for the Character Catalog SPA with URL-synced query parameters (`?page=` and `?search=`), nested master-detail rendering (`<Outlet />`), and Vitest/Playwright test coverage.
- **Justification:**
  - Provides a minimal setup with native `<Outlet />` and `useSearchParams` without route-tree codegen boilerplate.
  - Allows writing an explicit, type-safe parser and serializer for URL query parameters (`page` and `search`) isolated in a dedicated model helper/hook.
  - Supports deterministic unit and integration testing via `MemoryRouter` / `createMemoryRouter`.
  - Pairs cleanly with Zustand for client state and TanStack Query (or RTK Query) for server-state caching in later course modules.
- **Tradeoffs Accepted:** Route paths and dynamic parameter types (`useParams`) require manual TypeScript discipline rather than automatic route-tree type inference.

### Decision Point 2: React Router Mode — Declarative Mode (`BrowserRouter` + `Routes`)

- **Choice:** Declarative Mode (`BrowserRouter` + `Routes` + nested `<Route>` with `<Outlet />`)
- **Context:** Structuring client-side routes in a Feature-Sliced Design (FSD) codebase with strict port/adapter dependency injection, explicit loading/error states (including a detail panel spinner), and Vitest + React Testing Library coverage.
- **Justification:**
  - Keeps route definitions declarative and readable in JSX while preserving nested master-detail rendering via `<Outlet />`.
  - Integrates naturally with FSD dependency injection via React Context and custom hooks without requiring router factory wrappers for external `loader` functions.
  - Gives explicit, predictable control over component-level loading spinners, empty states, and `AbortController` request cancellation.
  - Simplifies unit and integration testing using `<MemoryRouter initialEntries={...}>` in Vitest + RTL.
- **Tradeoffs Accepted:** Data fetching happens inside component hooks (`useEffect`) rather than pre-fetching in route loaders, and render error boundaries are handled via an explicit React `ErrorBoundary` rather than route-level `errorElement` props.

### Decision Point 3: URL Schema & Query Parameter Rules

- **Choice:** Nested detail route (`/character/:id`) under `/` with explicit `?page=` and conditional `?search=` query parameters, `/about`, and an in-place `*` 404 route.
- **Context:** Coordinating list pagination, search filtering, and master-detail panel state in the URL while preserving query state across detail navigation and handling invalid paths or parameters gracefully.
- **Justification:**
  - Uses `/character/:id` as a nested child route under `/` so `<Outlet />` renders the character details beside the catalog list with shareable deep links; on initial load at `/`, no character is selected.
  - Preserves active `location.search` (`?page=N&search=...`) when opening, switching, or closing the detail panel (`close` navigates back to `/\${location.search}`).
  - Keeps `?page=1` explicitly visible in the URL by default (aligning with task FAQ requirements and E2E assertions) and normalizes invalid `page` values (`abc`, `0`, negative integers) to `?page=1` using `{ replace: true }`.
  - Appends `?search=<term>` only when non-empty, omits it when cleared, and resets `page` to `1` whenever the search query changes.
  - Handles nonexistent character IDs (e.g. `/character/999999`) gracefully inside the detail `<Outlet />` with an explicit error/not-found message without breaking the list view.
  - Renders the `*` catch-all 404 page in place without redirecting so the invalid URL stays visible alongside a link back to `/?page=1` (supported locally by Vite dev/preview server and in production via SPA fallback to `index.html`).
- **Tradeoffs Accepted:** Always keeping `?page=1` in the URL produces slightly longer default URLs and requires an initial normalization pass when visiting `/`, and all detail links/close controls must explicitly forward `location.search`.

### Decision Point 4: Playwright E2E Scope & Structure

- **Choice:** Route-mocked (`page.route`) Playwright E2E suite in `e2e/` organized into feature-focused specs running on headless Chromium via `webServer` (`pnpm build && pnpm preview`).
- **Context:** Validating production SPA routing, URL query synchronization (`?page=` and `?search=`), nested `<Outlet />` master-detail interactions, loading indicators, `/about` navigation, and `404` handling before release.
- **Justification:**
  - Intercepting `**/api/character**` via `page.route` with realistic JSON fixtures eliminates external API flakiness and rate limits while enabling deterministic assertions for slow detail-panel loading spinners, empty search results, and API errors.
  - Organizing tests into focused user-journey specs covering all required flows (`e2e/catalog-pagination.spec.ts` for list pagination and `?search=` filtering with `page=1` reset, `e2e/master-detail.spec.ts` for `<Outlet />` opening/closing/loading, and `e2e/navigation-404.spec.ts` for `/about` and unknown `*` routes) with shared route helpers, role-based locators, and web-first assertions (`toBeVisible()`, `toHaveURL()`) keeps failures isolated and maintainable.
  - Configuring `playwright.config.ts` with `headless: true` and `webServer` executing `pnpm build && pnpm preview` validates the real bundled production build deterministically in both local and CI environments.
- **Tradeoffs Accepted:** Fixture schemas must stay aligned with the real Rick and Morty API contract (validated separately by unit tests on response mappers), and cross-browser coverage is scoped to Chromium for faster CI feedback.

### AI Usage & Coaching Protocol

- **Role & Boundaries:** Used AI strictly in a **Strict Auditor (Code Reviewer & Quality Gatekeeper)** role to verify adherence to task requirements, TypeScript strictness, test coverage thresholds, and prohibited-pattern rules before commits.
- **Independent Decisions:** All architectural choices (React Router over TanStack Router, Declarative Mode over Data Mode, nested `/character/:id` + `?page=`/`?search=` URL schema, and route-mocked Playwright E2E organization) were selected and justified independently by the author.
- **Privacy & Security:** No API keys, tokens, credentials, or sensitive personal data were shared in prompts or committed to the repository.

---

## Upcoming Session Entries (Template for Subsequent Commits)

### YYYY-MM-DD — Session N: <Feature / Milestone Name>

- **Completed:**
  - <Implemented feature, tests, or refactoring>
- **Verification Status:**
  - `node scripts/verify-harness.mjs`: PASS
  - `pnpm lint` & `pnpm format`: PASS
  - `pnpm test --coverage`: PASS (Statements: XX%, Branches: XX%, Functions: XX%, Lines: XX%)
  - `pnpm build` & Playwright E2E: PASS

## Session 2 — 2026-12-22 — Implementation, Testing, Verification & Deployment

- **Branch:** `routing_yauheni-silkou` (target: `routing`)
- **Summary:** Completed the end-to-end implementation, unit/integration test suite, Playwright E2E suite, static verification checks, and production SPA deployment for the **Character Catalog** application.

### Changes Completed

- **Shared Configuration, URL State & API Layer:**
  - Added centralized route and Rick and Morty API configuration in `src/shared/config/`.
  - Implemented a pure, type-safe URL search parameter parser and normalizer (`?page=1` enforced by default, invalid `page` parameters normalized via `{ replace: true }`, and `?search=` queries resetting `page` to `1`) alongside a positive-integer `:id` parameter validator.
  - Built a typed `rickAndMortyAdapter` with runtime response validation, `response.ok` error handling, and `AbortController` request cancellation, injected into the component tree via `CharacterApiProvider`.
- **Routing, Master-Detail UI & Pages:**
  - Configured declarative client-side routing (`BrowserRouter` + `Routes`) in `AppRouter` with `MainLayout` (`NavLink` navigation + `<Outlet />`).
  - Implemented `CatalogPage` with a master-detail split layout combining `CharacterListPanel` (search bar, character grid/list, pagination controls) and `CharacterDetailPanel` (`/character/:id` rendered via `<Outlet />` with its own loading spinner, error feedback, and close link preserving `location.search`).
  - Added `AboutPage` (`/about`) and an in-place `*` `404` fallback page (`NotFoundPage`) that keeps the unrecognized URL visible alongside a link back to `/?page=1`.
- **Testing & Quality Gates:**
  - Replaced starter template tests with comprehensive Vitest + React Testing Library unit and integration tests using `<MemoryRouter>` and mocked `CharacterApiProvider` (`pnpm coverage` passed: Statements `93.53%`, Branches `84.75%`, Functions `94.52%`, Lines `93.88%`).
  - Implemented deterministic Playwright E2E specs (`e2e/catalog-pagination.spec.ts`, `e2e/master-detail.spec.ts`, `e2e/navigation-404.spec.ts`) using `page.route` network interception against `pnpm build && pnpm preview` on headless Chromium.
  - Verified clean execution across `node scripts/verify-harness.mjs`, `pnpm lint`, `pnpm format`, and `pnpm build` with zero errors or warnings.
- **Deployment:**
  - Deployed the production bundle to `https://yauheni-silkou.github.io/rs-react-setup/` with SPA client-side routing fallback configured via `.github/workflows/deploy-pages.yml`.
- **AI Assistance:**
  - Used AI assistant for architectural tradeoff analysis (Decision Points 1–4), FSD module boundary and TypeScript strictness checks, Vitest/Playwright test case planning, and `CHANGELOG.md` formatting; all code, tests, and deployment steps were reviewed and verified locally.
