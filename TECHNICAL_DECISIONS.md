# Skill Exchange Platform - Technical Decisions

This document explains the main choices made in the project and why. Sections marked _(planned)_ describe the intended approach for later phases and will be updated as they are built.

## 1. Technology choices

| Choice | Reason |
| --- | --- |
| React + Vite | Fast dev server, simple config, standard for new React projects |
| Tailwind CSS v4 | Utility classes keep styling next to the markup; v4 works through a Vite plugin with no separate config file |
| React Router DOM | Client-side routing with nested layouts (public, user dashboard, admin) |
| Context API | Enough for the two pieces of global state (theme and logged-in user). Redux is not needed |
| Axios | One configured client with base URL, token interceptor and shared error handling |
| Express 4 | Widely taught and documented. Async errors are passed on with a small `asyncHandler` wrapper |
| Sequelize + MySQL 8 | Relational data with many relationships (users, skills, exchanges, reviews) fits SQL well; migrations keep the schema versioned |
| express-validator | Declarative validation rules per route |
| bcrypt + jsonwebtoken | Standard password hashing and stateless authentication |
| Helmet, CORS, express-rate-limit | Basic security headers, restricting the allowed frontend origin, limiting brute-force login attempts |

Not used on purpose: Docker, MongoDB, Firebase, Redis, WebSockets, payment gateways, external AI APIs.

## 2. Backend architecture

Request flow:

```
route -> validator (express-validator) -> validate middleware -> [auth / role middleware] -> controller -> service -> Sequelize model -> MySQL
                                                                                                   |
                                                                          errors -> errorHandler -> JSON response
```

- **routes/** only map URLs to middleware and controllers.
- **controllers/** read the request, call a service, send the response with `sendSuccess` / `sendPaginated`.
- **services/** hold business rules and database queries (e.g. "only participants can update an exchange"). Keeping them out of controllers makes the rules easy to find and explain.
- **middleware/** - `errorHandler` (central error formatting, also converts Sequelize errors), `validate`, `rateLimiter`, and from Phase 2 `authenticate` / `authorize`.
- **utils/** - `ApiError` (throw with a status code), `asyncHandler`, `apiResponse`, `pagination`, `constants` (all enum values in one place).
- **config/** - `env.js` reads `.env` once; `database.js` is shared by the running app and sequelize-cli.

The server starts even if MySQL is down, so `/api/v1/health` can report the problem instead of the process crashing.

## 3. Frontend architecture

- `main.jsx` wraps the app in `ThemeProvider` and `BrowserRouter` (an `AuthProvider` is added in Phase 2).
- `layouts/` - `PublicLayout` (navbar + footer). `DashboardLayout` and `AdminLayout` with compact sidebars come later.
- `pages/` grouped by area: `public/`, `dev/`, later `dashboard/` and `admin/`.
- `components/ui/` - small reusable building blocks (Button, Input, Select, Alert, Spinner, EmptyState, StatusLabel). `components/layout/` - Navbar, Footer, ThemeToggle.
- `services/` - `api.js` (Axios instance) plus one file per resource (`healthService.js`, later `authService.js`, `skillService.js`, ...). Pages never call Axios directly.
- No frontend mock data. Pages that are not built yet show a clear "Planned for Phase X" message.

## 4. Database schema

13 tables. The suggested `Skill` + `UserOfferedSkill` tables were combined into a single `skill_listings` table, because every offered skill is owned by exactly one user and has its own description, level, format and location. `cities` and `localities` were added so the location selector and filters are driven by MySQL.

```mermaid
erDiagram
    users ||--|| user_profiles : has
    cities ||--o{ localities : contains
    cities ||--o{ user_profiles : "located in"
    localities ||--o{ user_profiles : "located in"
    users ||--o{ skill_listings : teaches
    users ||--o{ wanted_skills : wants
    skill_categories ||--o{ skill_listings : groups
    skill_categories ||--o{ wanted_skills : groups
    cities ||--o{ skill_listings : "offered in"
    users ||--o{ exchange_requests : sends
    users ||--o{ exchange_requests : receives
    skill_listings ||--o{ exchange_requests : "requested skill"
    skill_listings ||--o{ exchange_requests : "offered skill"
    exchange_requests ||--o{ exchange_sessions : has
    exchange_requests ||--o{ messages : has
    exchange_requests ||--o{ reviews : has
    users ||--o{ reviews : "writes / receives"
    users ||--o{ notifications : receives
    users ||--o{ reports : "reports / is reported"
    skill_listings ||--o{ reports : "is reported"
    reviews ||--o{ reports : "is reported"
```

| Table | Purpose | Key constraints |
| --- | --- | --- |
| `cities` | Browsable cities | `slug` unique, `is_default` (Wardha) |
| `localities` | Areas within a city | unique (`city_id`, `name`) |
| `users` | Login account, role, status | `email` unique, role ENUM USER/ADMIN |
| `user_profiles` | Bio, avatar, location, languages (JSON), availability (JSON), preferences | `user_id` unique (1:1) |
| `skill_categories` | Category list | `name`, `slug` unique |
| `skill_listings` | Skills a user teaches | indexes on (status, city, locality), category, user, title |
| `wanted_skills` | Skills a user wants to learn | unique (`user_id`, `title`) |
| `exchange_requests` | Request between sender and receiver | `reference` unique, indexes on (sender, status), (receiver, status) |
| `exchange_sessions` | Scheduled sessions | index on (exchange, date) |
| `messages` | Exchange messages | index on (exchange, created_at) |
| `reviews` | Rating 1-5 + comment | unique (`exchange_id`, `reviewer_id`), CHECK rating 1-5 |
| `notifications` | In-app notifications | index on (user, is_read) |
| `reports` | Moderation reports (user / listing / review) | index on status |

### Deletion behaviour

Exchange history must never break, so:

- Users and skill listings referenced by exchanges use `ON DELETE RESTRICT`. Users are suspended (`status`) and listings deactivated (`status = INACTIVE / REMOVED`) instead of deleted.
- Exchanges are never deleted; their status changes (CANCELLED, REJECTED, ...).
- Data that only makes sense with its parent uses `CASCADE`: profile -> user, wanted skills -> user, notifications -> user, messages -> exchange.
- Optional location / report targets use `SET NULL`.

### Conventions

- Tables and columns use `snake_case` (`underscored: true`); models use `camelCase`.
- All tables have `created_at` / `updated_at`.
- Schema changes are made only through migrations (no `sequelize.sync()`).
- Seeders use `INSERT IGNORE` on unique keys and sequelize-cli's `SequelizeData` table, so running them again does not duplicate data.
- Timezone is set to `+05:30` (IST).

## 5. Authentication approach (implemented, Phase 2)

- Passwords are hashed with bcrypt (10 salt rounds) in `services/authService.js`. The `User` model's default scope excludes `password_hash`, and `toJSON()` removes it as a second safety net.
- On register/login the API returns a JWT containing only `{ sub: user.id }`. The token is stored in `localStorage` (`sep-token`) and sent as `Authorization: Bearer <token>` by the Axios interceptor.
- `middleware/auth.js` (`authenticate`) verifies the token and **loads the user from MySQL** on every request, checking `status === 'ACTIVE'`, so the role and status always come from the database, never from the token payload or from React.
- Registration runs inside a Sequelize transaction that creates both the `User` and a default `UserProfile` (pre-selecting Wardha when cities are seeded).
- `/auth/register` and `/auth/login` use the stricter `authLimiter`.

## 6. Authorization approach (middleware implemented in Phase 2; resource checks added per feature)

- `authorize('ADMIN')` middleware in `middleware/auth.js` protects administrative routes.
- Profile updates (`/profiles/me`) are always scoped to `req.user.id`, preventing users from editing another member's profile.
- Ownership checks for listings, exchanges, messages, and reviews will live in their respective services as those phases are built.
- React route guards (`ProtectedRoute`, `AdminRoute`, `GuestOnlyRoute` in `RouteGuards.jsx`) handle navigation UX; the backend remains the real enforcement layer.

## 7. Exchange workflow (implemented, Phase 5)

Allowed status transitions (enforced in `backend/services/exchangeService.js`):

| From | To | Who |
| --- | --- | --- |
| PENDING | ACCEPTED / REJECTED | Receiver |
| PENDING | CANCELLED | Sender |
| ACCEPTED | IN_PROGRESS | Either participant (`START` action, or automatically when a session is scheduled) |
| ACCEPTED / IN_PROGRESS | CANCELLED | Either participant |
| ACCEPTED / IN_PROGRESS | COMPLETED | When both `sender_completed` and `receiver_completed` are true (`COMPLETE` action) |

References look like `SEP-2026-4F7K2Q` (prefix, year, 6 random characters), checked for uniqueness against MySQL before saving. The 3-step `ExchangeRequestModal` clearly states **"Skill Exchange — No Payment Required"**; there are no prices or payment fields anywhere. Notifications are automatically written to `notifications` on create, accept, reject, cancel, and completion events.

## 8. Matching algorithm (implemented, Phase 4)

Plain JavaScript scoring in `backend/services/matchService.js` over candidate listings fetched with Sequelize/MySQL (no AI or external services):

| Rule | Points | Explanation shown |
| --- | --- | --- |
| Listing title shares keywords with a wanted skill | 40 | "Offers a skill you want to learn (<skill>)." |
| Listing is in a category of a wanted skill (category only) | 25 | "Teaches in a category you want to learn (<category>)." |
| Owner wants a skill I offer (reciprocal match) | 20 | "Wants to learn a skill you offer (<skill>)." |
| Teaching format compatible with my preference | 10 | "Offers your preferred teaching format." |
| Same city (or listing is online) | 10 (5 for hybrid outside city) | "Available in your selected city." / "Teaches online, so distance is not a problem." |
| Shared language | 10 | "Matches your preferred language." |
| Overlapping availability slot | 5 | "Available at times that suit you." |
| Average rating ≥ 4 or completed exchanges > 0 | 5 | "Highly rated by other members." / "Has completed exchanges before." |

Results are filtered to listings that actually teach a wanted skill/category, sorted by score descending, and returned via `GET /api/v1/users/me/matches`.

## 9. Location filtering (implemented, Phase 4)

- Cities and localities are stored in MySQL; `GET /api/v1/locations/cities` returns all 12 Maharashtra cities with Wardha marked `isDefault: true`.
- `LocationContext` (`frontend/src/context/LocationContext.jsx`) defaults to `wardha` on first visit, persists the selection in `localStorage` (`sep-city`), and exposes `LocationSelector` in the main navigation, Home hero, and Discover Members page.
- `BrowseSkillsPage`, `DiscoverMembersPage`, and `HomePage` pass the selected city (and optional locality) to backend APIs. Online-only listings (`teaching_format = ONLINE`) can be included regardless of selected city via the `includeOnline` option.

## 10. Image storage

- Profile avatars and skill listing images currently support optional `http`/`https` URLs stored in MySQL (`avatar_url`, `image_url`), with `avatar_file_id` and `image_file_id` columns already in place if ImageKit uploads are added later.
- External ImageKit credentials were intentionally not required in Phase 3 so the project runs completely locally without third-party API keys.

## 11. UI design system

- Goal: a calm, practical community site, not a generic SaaS template.
- Colours (CSS variables in `src/index.css`, exposed to Tailwind with `@theme inline`):
  - Light: warm off-white background `#f7f5f0`, white surfaces, charcoal text `#1f2328`, muted teal accent `#0f766e`, coral highlight `#b9533b`.
  - Dark: charcoal background `#15171a`, slate surfaces `#1e2125`, light text `#e8e6e1`, lighter teal `#3fb3a4`.
- Typography: serif display headings (Georgia stack) for an editorial feel, system sans-serif for body text. No web font downloads.
- Structure over decoration: dividers, definition lists, tables and numbered lists instead of card grids everywhere. Small radius (`rounded-md`) used selectively; status labels are square-cornered outlines, not pills.
- No logo or brand mark: the name "Skill Exchange Platform" is shown as text. No sparkle / robot / AI icons, no emojis.
- Accessibility: visible focus outlines, `aria-*` on form controls, skip-to-content link, labelled icon buttons.

## 12. Theme implementation

- `ThemeContext` holds `theme` (`light` | `dark`) and `toggleTheme`; `useTheme()` reads it.
- Tailwind dark variant is class-based: `@custom-variant dark (&:where(.dark, .dark *))`.
- Because all components use token classes (`bg-surface`, `text-fg`, `border-line`), switching the `.dark` class on `<html>` re-themes everything without per-component `dark:` classes.
- The choice is saved in localStorage (`sep-theme`). Light is the default for first-time visitors.
- An inline script in `index.html` applies the saved class before React loads, which prevents a flash of the wrong theme.

## 13. API conventions

- Base path `/api/v1`, resource-based routes, standard HTTP methods.
- Success: `{ success: true, message, data }`; paginated lists add `pagination: { total, page, limit, totalPages }`.
- Errors: `{ success: false, message, errors: [{ field, message }] }`.
- Status codes: 200 OK, 201 Created, 400 validation, 401 not logged in, 403 not allowed, 404 not found, 409 duplicate, 429 rate limited, 500 server error.
- Query parameters for lists: `page`, `limit` (max 50), `sort`, and resource-specific filters (`q`, `category`, `level`, `format`, `city`, `locality`, `language`, `minRating`).
