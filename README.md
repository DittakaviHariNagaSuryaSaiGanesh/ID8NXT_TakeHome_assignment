# Service usage dashboard

## Run frontend and backend with Docker

From this directory:

```sh
docker build -t service-dashboard .
docker run --rm --name service-dashboard -p 3001:3001 service-dashboard
```

Open http://localhost:3001. The single container serves the compiled React app and Express API on the same port. No separate frontend server or API proxy is needed in Docker.

The image builds the frontend in a separate build stage and runs as a non-root user. Local `.env` files are excluded from the image. Supply environment variables at runtime if needed. To use a different host port, use `-p 8080:3001` and open http://localhost:8080.

Health check: http://localhost:3001/api/health.

For local frontend development and tests, see [frontend/README.md](frontend/README.md).

## GitHub Actions and Cloudflare

The workflow `.github/workflows/ci-cd.yml` checks pull requests and pushes to `main`. It runs frontend tests, builds React, runs backend tests (including frontend serving), and validates the Worker bundle. Successful pushes to `main` deploy to Cloudflare Workers. Pull requests never deploy.

Cloudflare serves React assets and sends `/api` requests to the same Express router used by Docker. The Worker name defaults to `id8nxt-service-dashboard` in `wrangler.jsonc`; change it before connecting to an existing project. No Docker container is needed on Cloudflare for this deployment.

One-time account setup:

1. Push this repository to your GitHub account.
2. In Cloudflare, create an API token using the **Edit Cloudflare Workers** template, scoped to your intended account. Static assets and the bundled JSON dataset require no database bindings.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions**, and add repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Keep token values out of source files and chat.
4. Push to `main` or run **Test and deploy to Cloudflare** from the Actions tab. The deploy logs show the resulting `workers.dev` URL. For custom domains, configure the domain in Cloudflare after the first deployment.

Local Cloudflare validation (install backend and frontend dependencies first):

```sh
npm ci
npm run build
npm run check:cloudflare
npm run dev:cloudflare
```

For a manual deployment, authenticate using `npx wrangler login`, then run `npm run deploy`. The GitHub workflow uses the repository secrets instead of interactive login.

The workflow is configured in source; automatic deployment becomes active only after the repository is pushed and Cloudflare credentials are configured.
