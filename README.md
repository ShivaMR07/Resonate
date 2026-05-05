# Resonate — Full-stack room chat

Production-ready **Node.js + Express + MongoDB** API and a **Vite + React** web UI: sign in, browse rooms, join or create rooms, send messages (REST + polling), view activity, and edit your profile.

## Project status

**Backend + frontend are implemented.** The API covers JWT auth, profiles, rooms (membership in DB), REST chat, event logs, seed data, Postman collection, smoke script, Docker (Mongo + API + built UI), security headers, env validation, and graceful shutdown.

## Features

### API & data

- JWT auth (`signup`, `login`)
- Profile get/update
- Room create / join / leave / list
- Text chat per room (REST); messages stored in MongoDB
- Event logs (join / leave) per room
- Seed script for 2–3 users
- Postman collection + smoke script

### Web app (`client/`)

- **Tailwind CSS** styling (shared palette, motion, focus rings, responsive layout)
- **Navbar + workspace sidebar + main panel** (mobile drawer with overlay)
- Login & signup with centered glass cards, validation, and toasts
- Sidebar channel list (search-friendly naming, member badges, skeleton loading)
- Room view: Slack-style message timeline (day dividers, contrasting bubbles) + **Activity** tab
- Profile page with summary card + editable form
- JWT in `localStorage`; Vite dev proxies `/api` → backend; `ToastProvider` for lightweight feedback

## Project structure

```txt
client/          # Vite + React SPA
src/             # Express API (config, controllers, models, routes, middleware)
scripts/         # seed.js, smoke-test.js
server.js
Dockerfile       # multi-stage: builds client, runs API with client/dist
docker-compose.yml
postman_collection.json
```

## Setup

1. Install root (API) dependencies and client dependencies:

```bash
npm install
npm install --prefix client
```

(The first `npm install` is from the repo root; the second installs the React app in `client/`. Running `npm install` only inside `client/` also works.)

2. Create environment file:

```bash
copy .env.example .env
```

3. Create `.env` from `.env.example`. **`MONGO_URI` and `JWT_SECRET` are required** (the server will not start without them).

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resonate_db
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=1d
```

Use a long random string for `JWT_SECRET` in production.

4. (Optional) Seed test data:

```bash
npm run seed
```

5. **Development (recommended):** two terminals — API and web UI.

Terminal A — API on port 5000:

```bash
npm start
```

Terminal B — Vite dev server (proxies `/api` to the API):

```bash
npm run client:dev
```

Open **http://localhost:5173** in the browser. Sign up or use seeded users (`npm run seed`): e.g. `alice@example.com` / `password123`.

On **Windows PowerShell**, if `npm` fails with an execution policy error, use `npm.cmd start`, `npm.cmd run client:dev`, or run `node server.js` / `cd client && npx.cmd vite`.

6. **Production-style (single port):** build the SPA, then start Node; the server serves `client/dist` at `/` and keeps `/api` as the JSON API.

```bash
npm run client:build
npm start
```

Open **http://localhost:5000** (or your `PORT`). Until you run `client:build`, `/` stays the JSON API index or you use the Vite dev URL.

7. (Optional) Automated API check (API must be running):

```bash
npm run smoke
```

Health check:

```http
GET http://localhost:5000/api/health
```

### Docker (MongoDB + API)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose).

From the project root:

```bash
docker compose up --build
```

The API listens on **http://localhost:5000** and MongoDB on **localhost:27017**. Compose sets `MONGO_URI` and a default `JWT_SECRET`; override with a `.env` file in the same folder (`JWT_SECRET=...`) for production.

Seed the database (optional):

```bash
docker compose exec api node scripts/seed.js
```

Then run `GET http://localhost:5000/api/health` or `npm run smoke` from the host while the stack is up.

### Postman: suggested order after health

1. Import `postman_collection.json` and set collection variables: `baseUrl` (e.g. `http://localhost:5000`), `token`, `roomId` (can stay empty until step 4).
2. **Auth – Login** (e.g. `alice@example.com` / `password123`) → copy `token` into the `token` variable.
3. **Profile – Get** then **Profile – Update** (uses `token`).
4. **Rooms – List** → copy a room `_id` into `roomId` (after seed, use the “General” room).
5. **Rooms – Join** (as another user: run **Login** with Bob/Charlie, paste that JWT into `token`, then Join).
6. **Chat – Send Message** and **Chat – Get Messages**.
7. **Rooms – Leave** (optional) then **Events – Get Room Events** to see `JOIN_ROOM` / `LEAVE_ROOM` entries.

## API Endpoints

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`

Example signup body:

```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "password123"
}
```

### Profile (Protected)

- `GET /api/profile`
- `PUT /api/profile`

Example update body:

```json
{
  "name": "Alice Updated",
  "bio": "Backend engineer"
}
```

### Rooms (Protected)

- `GET /api/rooms`
- `POST /api/rooms`
- `POST /api/rooms/:roomId/join`
- `POST /api/rooms/:roomId/leave`

Example create room body:

```json
{
  "name": "General",
  "description": "General discussion room"
}
```

### Chat (Protected)

- `POST /api/chat/:roomId/messages`
- `GET /api/chat/:roomId/messages`

Example send message body:

```json
{
  "text": "Hello everyone!"
}
```

### Events (Protected)

- `GET /api/events/:roomId`

## Testing with 2-3 Users

1. Run seed:
   - `npm run seed`
2. Login as each user:
   - `alice@example.com / password123`
   - `bob@example.com / password123`
   - `charlie@example.com / password123`
3. Copy JWT from each login response.
4. Use Postman collection (`postman_collection.json`) with different tokens.
5. Simulate flow:
   - Alice creates room
   - Bob joins room
   - Alice and Bob send messages
   - Bob leaves room
   - Fetch messages and events by room ID

## Notes

- All protected routes require:
  - `Authorization: Bearer <token>`
- Event types stored:
  - `JOIN_ROOM`
  - `LEAVE_ROOM`
