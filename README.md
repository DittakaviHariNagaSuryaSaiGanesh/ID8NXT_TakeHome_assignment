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
