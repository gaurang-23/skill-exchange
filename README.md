# Skill Exchange Platform

Skill Exchange Platform is a peer-to-peer web application where people teach skills they know and learn skills from other members in return. There is no money involved: a member who teaches Java can learn UI/UX design from a member who wants to learn Java.

The default browsing location is **Wardha, Maharashtra, India**, and the platform covers 12 cities across Maharashtra.

> **Status:** All 9 development phases are complete. See [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) for the full phase breakdown and [TECHNICAL_DECISIONS.md](TECHNICAL_DECISIONS.md) for architecture notes.

---

## Main features (planned)

- Registration, login and JWT authentication with USER and ADMIN roles
- Member profiles with city, locality, languages and availability
- Skills a member can teach (listings) and skills they want to learn
- Browse skills with backend search, filters, sorting and pagination
- Location-based browsing (Wardha by default, 12 Maharashtra cities, locality filter)
- Simple rule-based skill matching with plain-English explanations
- Exchange requests with a non-monetary confirmation step and a unique reference
- Accept / reject / cancel, session scheduling and exchange messaging
- Reviews and ratings after completed exchanges
- Notifications
- Admin dashboard: statistics, users, categories, listings, exchanges, reports, reviews
- Complete light and dark theme

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router DOM, Tailwind CSS v4, Axios, Context API, Lucide React |
| Backend | Node.js, Express 4, Sequelize 6, express-validator, JWT, bcrypt, Helmet, CORS, express-rate-limit |
| Database | MySQL 8 (local), Sequelize migrations and seeders |
| Images | ImageKit (optional, added in Phase 3 only if needed) |

No Docker, cloud databases or payment gateways are used. Everything runs locally.

## Project structure

```
skill-exchange/
├── backend/
│   ├── config/          # env.js (reads .env), database.js (Sequelize + sequelize-cli config)
│   ├── controllers/     # Handle req/res, call services
│   ├── middleware/      # Error handler, validation, rate limiting (auth middleware in Phase 2)
│   ├── migrations/      # One migration per table
│   ├── models/          # Sequelize models and associations
│   ├── routes/          # Express routers, mounted under /api/v1
│   ├── scripts/         # Helper scripts (db connection check)
│   ├── seeders/         # Repeatable seed data
│   ├── services/        # Business logic and database queries
│   ├── utils/           # ApiError, asyncHandler, response helpers, constants
│   ├── validators/      # express-validator rule sets (from Phase 2)
│   ├── app.js           # Express app setup
│   └── server.js        # Starts the server
├── frontend/
│   └── src/
│       ├── components/  # ui/ (Button, Input, ...) and layout/ (Navbar, Footer, ThemeToggle)
│       ├── context/     # ThemeContext (AuthContext in Phase 2)
│       ├── hooks/       # useTheme, useDocumentTitle
│       ├── layouts/     # PublicLayout (dashboard layouts later)
│       ├── pages/       # public/, dev/ and later dashboard/ and admin/
│       ├── services/    # Axios client and API functions
│       └── utils/       # Constants
├── README.md
├── PROJECT_PROGRESS.md
└── TECHNICAL_DECISIONS.md
```

## Local setup

### 1. Prerequisites

- Node.js 18 or newer
- MySQL Server 8.x installed locally
- Optional: Sqlectron (or MySQL Workbench) to browse the database

### 2. Install and start MySQL 8

1. Download MySQL Community Server 8 from https://dev.mysql.com/downloads/mysql/ and install it. Remember the root password you set.
2. Start the MySQL service:
   - **Windows:** open *Services* (`services.msc`), find **MySQL80** and click *Start*, or run `net start MySQL80` in an Administrator terminal.
   - **macOS (Homebrew):** `brew services start mysql`
   - **Linux:** `sudo systemctl start mysql`
3. Check that it is running:
   ```bash
   mysql -u root -p -e "SELECT VERSION();"
   ```
   On Windows the client is at `C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe` if it is not on your PATH.

### 3. Create the database

```sql
CREATE DATABASE skill_exchange_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Optionally create a separate user instead of using root:

```sql
CREATE USER 'sep_user'@'localhost' IDENTIFIED BY 'choose_a_password';
GRANT ALL PRIVILEGES ON skill_exchange_platform.* TO 'sep_user'@'localhost';
FLUSH PRIVILEGES;
```

### 4. Configure the backend

```bash
cd backend
npm install
copy .env.example .env      # Windows  (macOS/Linux: cp .env.example .env)
```

Edit `backend/.env`:

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | React dev server URL allowed by CORS (default `http://localhost:5173`) |
| `DB_HOST`, `DB_PORT` | MySQL host and port (default `127.0.0.1`, `3306`) |
| `DB_NAME` | `skill_exchange_platform` |
| `DB_USER`, `DB_PASSWORD` | Your local MySQL credentials |
| `DB_LOGGING` | `true` to print SQL queries |
| `JWT_SECRET` | Long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `IMAGEKIT_*` | Optional, only needed once image uploads are enabled |

### 5. Check the connection, run migrations and seeders

```bash
npm run db:check      # verifies credentials and that the database exists
npm run db:migrate    # creates all tables
npm run db:seed       # inserts reference data (cities, localities, categories)
```

Seeders are repeatable: running `npm run db:seed` again does not create duplicates. `npm run db:reset` drops and recreates everything.

### 6. Start the backend

```bash
npm run dev           # nodemon, restarts on changes
```

The API runs at http://localhost:5000/api/v1. Check http://localhost:5000/api/v1/health.

### 7. Start the frontend

```bash
cd frontend
npm install
copy .env.example .env      # optional - the default API URL is already http://localhost:5000/api/v1
npm run dev
```

Open http://localhost:5173. The page http://localhost:5173/dev/status shows whether the API and MySQL are reachable, and http://localhost:5173/dev/design-system shows the UI components in both themes.

## ImageKit setup

Not used yet. If image uploads are added in Phase 3, the private key will only live in `backend/.env` and uploads will go through the backend. Setup steps will be documented here.

## Demo accounts (development only)

After running `npm run db:migrate` and `npm run db:seed` inside `backend/`, the database contains 1 administrator, 18 regular members across all 12 Maharashtra cities (6 in Wardha), 15 skill categories, 36 offered skill listings, 26 wanted skills, 12 exchange requests, 6 sessions, 10 messages, 7 reviews, notifications, and 3 moderation reports. All passwords are stored as bcrypt hashes.

| Role | Name | Email | Password | City |
| --- | --- | --- | --- | --- |
| ADMIN | Platform Administrator | `admin@skillexchange.local` | `Admin@123` | Wardha |
| USER | Aarav Deshmukh | `aarav.deshmukh@example.com` | `Demo@123` | Wardha (Ramnagar) |
| USER | Snehal Kulkarni | `snehal.kulkarni@example.com` | `Demo@123` | Wardha (Civil Lines) |
| USER | Rohan Meshram | `rohan.meshram@example.com` | `Demo@123` | Wardha (Arvi Naka) |
| USER | Prachi Joshi | `prachi.joshi@example.com` | `Demo@123` | Wardha (Sewagram) |
| USER | Omkar Ingle | `omkar.ingle@example.com` | `Demo@123` | Wardha (Bachelor Road) |
| USER | Siddharth Pande | `siddharth.pande@example.com` | `Demo@123` | Nagpur (Dharampeth) |

All 18 seeded regular user accounts use the development password `Demo@123`.

> **Tip:** Log in as `aarav.deshmukh@example.com` / `Demo@123` to immediately see Wardha listings, incoming & outgoing requests, active exchanges, upcoming sessions, messages, reviews, and rule-based matches. Log in as `admin@skillexchange.local` / `Admin@123` to explore the Admin Dashboard at `/admin`.

## API documentation

All endpoints are under `/api/v1` and use this response format:

```json
{ "success": true, "message": "...", "data": {} }
{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "..." }] }
```

Paginated lists also return `pagination: { total, page, limit, totalPages }`.

| Method | Endpoint | Auth | Description | Status |
| --- | --- | --- | --- | --- |
| GET | `/health` | Public | API and MySQL connection status | Done |
| POST | `/auth/register` | Public | Register a new account and default profile | Done |
| POST | `/auth/login` | Public | Log in and receive a JWT | Done |
| POST | `/auth/logout` | User | Confirm logout | Done |
| GET | `/auth/me` | User | Fetch current user and profile | Done |
| PATCH | `/auth/password` | User | Change password | Done |
| GET | `/profiles/me` | User | Fetch own profile | Done |
| PUT | `/profiles/me` | User | Update own profile | Done |
| GET | `/profiles/:userId` | Public | Fetch public member profile | Done |
| GET | `/locations/cities` | Public | List Maharashtra cities and localities | Done |
| GET | `/categories` | Public | List active skill categories with listing counts | Done |
| GET | `/skills` | Public | Search, filter, sort, and paginate skill listings | Done |
| GET | `/skills/:id` | Public | Fetch full details for a single skill listing | Done |
| GET | `/skills/me/offered` | User | List own offered skills | Done |
| POST | `/skills` | User | Create an offered skill listing | Done |
| PUT | `/skills/:id` | User (owner) | Update own offered skill listing | Done |
| PATCH | `/skills/:id/status` | User (owner) | Activate or deactivate own offered skill | Done |
| DELETE | `/skills/:id` | User (owner) | Delete own skill (or deactivate if linked to exchanges) | Done |
| GET | `/skills/me/wanted` | User | List own wanted skills | Done |
| POST | `/skills/wanted` | User | Add a wanted skill | Done |
| PUT | `/skills/wanted/:id` | User (owner) | Update a wanted skill | Done |
| DELETE | `/skills/wanted/:id` | User (owner) | Remove a wanted skill | Done |
| GET | `/users/members` | Public (optional auth) | Discover members with city, locality, category, format, search, sort & pagination | Done |
| GET | `/users/me/matches` | User | Rule-based skill matches with plain-English explanations | Done |
| POST | `/exchanges` | User | Create exchange request with unique reference & receiver notification | Done |
| GET | `/exchanges` | User | List own exchanges (`bucket`: incoming/outgoing/active/completed/history/all) | Done |
| GET | `/exchanges/stats` | User | Live counts of incoming, outgoing, active, and completed exchanges | Done |
| GET | `/exchanges/:id` | Participant / Admin | Fetch a single exchange | Done |
| PATCH | `/exchanges/:id/status` | Participant | Perform status action (`ACCEPT`, `REJECT`, `CANCEL`, `START`, `COMPLETE`) | Done |
| GET | `/sessions` | User | List scheduled sessions across own exchanges | Done |
| POST | `/sessions` | Participant | Schedule a learning session on an active exchange | Done |
| PATCH | `/sessions/:id/status` | Participant | Mark a scheduled session `COMPLETED` or `CANCELLED` | Done |
| GET | `/messages/conversations` | User | List exchange conversations with last message & unread count | Done |
| GET | `/messages/exchange/:exchangeId` | Participant | Fetch chronological messages for an exchange (marks incoming read) | Done |
| POST | `/messages/exchange/:exchangeId` | Participant | Send a message in an exchange | Done |
| GET | `/notifications` | User | List notifications and unread count | Done |
| PATCH | `/notifications/read-all` | User | Mark all notifications as read | Done |
| PATCH | `/notifications/:id/read` | User | Mark a notification as read | Done |
| DELETE | `/notifications/:id` | User | Delete a notification | Done |
| POST | `/reviews` | Participant | Submit a review (1–5) after a completed exchange | Done |
| GET | `/reviews/me` | User | Fetch received, written, and pending-review exchanges | Done |
| GET | `/reviews/user/:userId` | Public | List visible reviews for a member | Done |
| POST | `/reports` | User | Submit a moderation report | Done |
| GET | `/admin/stats` | Admin | Live platform statistics from MySQL | Done |
| GET / PATCH | `/admin/users`, `/admin/users/:id/status` | Admin | List/search users, suspend or activate accounts | Done |
| GET / POST / PUT / PATCH | `/admin/categories`, `/admin/categories/:id` | Admin | Manage skill categories | Done |
| GET / PATCH | `/admin/skills`, `/admin/skills/:id/status` | Admin | Moderate skill listings | Done |
| GET | `/admin/exchanges` | Admin | Monitor all exchanges | Done |
| GET / PATCH | `/admin/reports`, `/admin/reports/:id` | Admin | Review and resolve/dismiss reports | Done |
| GET / PATCH | `/admin/reviews`, `/admin/reviews/:id/status` | Admin | Hide or restore reviews | Done |

## Screenshots

Screenshots will be added once the main pages are complete.
