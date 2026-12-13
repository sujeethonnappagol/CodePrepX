# CodePrepX

CodePrepX is a pattern-first DSA practice app with a student workspace and a separately protected admin area. The repository contains a Vite/React client and an Express/Mongoose API.

## Requirements

- Node.js 20+
- MongoDB 7+ locally or MongoDB Atlas

## Local development

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters. Never use the example admin values.
2. Install dependencies with `npm install`.
3. Create the initial topics, patterns, curated sample problems, and admin account from those environment values using `npm run seed`. The seed script rejects the example admin credentials.
4. Start both apps with `npm run dev`. The frontend runs at http://localhost:5173 and the API at http://localhost:4000.

Student pages live under `/student/*`; admin pages live under `/admin/*`. The admin account is created only by the seed script. Students cannot promote themselves or access admin APIs. Admin question import/export uses JSON files; sheets accept one question slug per line. Student progress, bookmarks, notes, revision flags, and profile changes are scoped to the authenticated user.

Google sign-in is optional. In Google Cloud Console, create a Web OAuth client, add `http://localhost:4000/api/auth/google/callback` as an authorized redirect URI, then set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in `server/.env`. New Google accounts are created with the student role. If these values are empty, the Google option reports that it is not configured; password sign-in continues to work.

Without a database the client still presents its built-in learning catalog; account and persisted progress features need the API and MongoDB.

## Production

- Deploy `client` as a Vercel Vite app. Set `VITE_API_URL` to the public API origin (including `/api`).
- Deploy the API to Render from the repository Blueprint in `render.yaml`. It runs from `server` with `npm install` and `npm start`, and checks `/api/health` before routing traffic.
- During Blueprint setup, provide `MONGODB_URI` (your Atlas connection string) and `CLIENT_ORIGIN` (the exact deployed frontend origin, without a trailing slash). Render generates `JWT_SECRET` for the service.
- In MongoDB Atlas, allow connections from the Render service's outbound IP addresses. Avoid opening Atlas access to all IPs for a production database.
- HTTPS is required for secure cookies. The Blueprint sets `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` for a separately hosted frontend and API.
- Optional Google and GitHub sign-in need their client IDs and secrets added as Render environment variables. Set each provider's callback URL to `https://<your-render-service>.onrender.com/api/auth/google/callback` or `/api/auth/github/callback`, and register that exact URL with the provider.
- Set `VITE_API_URL` in the frontend build environment. Keep all credentials in the host secret manager.

## API outline

Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`; optional Google OAuth uses `GET /api/auth/google` and its callback.
Catalog: `GET /api/topics`, `GET /api/patterns`, `GET /api/problems` (search/filter query params), `GET /api/problems/:slug`.
Student: `GET /api/student/dashboard`, `GET/POST /api/progress`, `PUT /api/progress/:problemId`, bookmarks under `/api/bookmarks`, notes under `/api/notes/:problemId`.
Admin: `GET /api/admin/dashboard`, paginated problem and student lists, `/api/admin/topics`, `/api/admin/patterns`, and `/api/admin/analytics`; topic, pattern and problem CRUD is under their corresponding catalog routes.

All admin routes require a server-verified admin role. Auth uses HTTP-only JWT cookies, bcrypt password hashes, validation, rate limiting, and Mongo sanitization. Never commit secrets. The starter seed intentionally contains a small curated set of examples rather than asserting that generated records are verified interview questions; add/import a vetted dataset for a larger library.

## PWA and offline use

The app has an installable manifest with 192px and 512px icons, a service worker, an offline app shell, an install control, and an update prompt. It caches public app assets and catalog GETs. Private API responses are marked `no-store` and excluded from caching. Progress changes can be queued per account while offline and replayed when connectivity returns while the app is open. Background sync while the app is closed is not implemented.

## Security and scope

Code execution is not provided. Never execute submitted code on the API host. Use a separately isolated execution service with strict resource controls if adding a judge. This starter is a working foundation and should receive deployment-specific review, operational monitoring, backups, and a vetted content import before production student data is collected.
