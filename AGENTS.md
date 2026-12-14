# CodePrepX Agent Instructions

These workspace instructions are loaded by Google Antigravity from the repository root. Read [README.md](README.md) for setup, deployment, and API details.

## Project Map

- `client/` is the React 18, TypeScript, and Vite PWA. `client/src/App.tsx` owns app routing and page composition; `client/src/api.ts` centralizes API access.
- `server/` is the Express and Mongoose API. `server/src/index.js` owns models, middleware, authentication, and routes; `server/src/seed.js` creates initial data and the admin account.
- Keep changes within the owning client or server boundary. Preserve the existing local style, including compact legacy files; avoid unrelated formatting rewrites.

## Commands and Validation

- `npm run dev` starts the client and API together.
- `npm run build` runs the client TypeScript build and Vite production build.
- `npm run seed` initializes database data and an admin account; it requires the server environment and MongoDB described in the README.
- There are no repository test or lint scripts. For client changes, run `npm run build`; for server changes, inspect the affected route/model behavior and run any focused available checks.

## Security and Data Boundaries

- Treat server authorization as authoritative. Admin APIs must enforce the server-verified admin role; client-side route guards are not authorization.
- Keep sessions in HTTP-only cookies. Do not expose credentials or secrets in client code or commit environment files.
- Preserve `no-store` handling and PWA cache exclusions for private API responses. Only public app assets and catalog responses may be cached as configured.
- Never execute submitted code on the API host. The app does not provide a code-execution service.
