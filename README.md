# Farming Simulator GUIDE PRO

Existing React + TypeScript + TanStack Start application. This repository package is prepared for safe GitHub source control and automated build validation.

## Important hosting note

This project uses **TanStack Start server rendering and server routes/functions** (including API routes and server-side Supabase integrations). GitHub Pages is a static-only host and cannot run those server features as-is. Do not enable a GitHub Pages deployment workflow for this full application without first migrating server functionality to a supported backend or converting the app to a genuinely static client-only build.

You can publish this source code in a GitHub repository now. For a live full-featured deployment, use a host that supports the project's TanStack Start server runtime, and configure the required environment variables as hosting secrets.

## Local development

Requirements: Bun (recommended; `bun.lock` is included) or a compatible Node.js environment.

```sh
bun install --frozen-lockfile
cp .env.example .env
# Fill in the required environment variables
bun run dev
```

## Validation

```sh
bun run test
bun run build
```

A GitHub Actions workflow runs tests and a production build on pushes and pull requests.

## Environment variables

See `.env.example`. Never commit `.env`, service-role keys, API keys, or cron secrets. Set server-side values in the deployment provider's secret manager. The `VITE_` Supabase URL and publishable/anon key are client-visible by design; secure data access with Supabase Row Level Security.

## PWA

The project includes a web app manifest, app icons, and a service worker setup. PWA installation requires HTTPS and a deployment that serves the built app and service worker at the expected origin/path.
