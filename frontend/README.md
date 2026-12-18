# Orbit service dashboard

Responsive React dashboard: desktop/tablet table and mobile record cards. Search matches service or region. Date ranges are inclusive. Search updates results as you type and resets pagination. The Apply filters button applies date changes; live search keeps the last applied date range. Summary metrics reflect only the current page.

Start the backend from the repository root in one terminal:

```sh
cd backend
npm install
npm start
```

Start the frontend in a second terminal from the repository root:

```sh
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Vite proxies `/api` to http://localhost:3001. For another backend port, use `API_TARGET=http://localhost:YOUR_PORT npm run dev`.

Run frontend tests and build:

```sh
npm test
npm run build
```

Tests cover fetching, metrics, filters, invalid dates, pagination, reset, empty results, loading, error recovery, refresh and request cancellation.

Production: serve `dist` and route `/api` on the same origin to Express. The development proxy only runs with `npm run dev`. Fonts fall back to local sans-serif if Google Fonts is unavailable.

## Source structure

- `App.jsx` renders the dashboard page.
- `pages/Dashboard.jsx` coordinates live search, applied dates, and pagination.
- `components/` contains controlled filter/pagination controls, metrics, the responsive table, request states, and page layout.
- `hooks/useServiceUsage.js` handles request lifecycle, cancellation, refresh, and stale response protection.
- `services/usageApi.js` builds query parameters and handles API responses.
- `utils/formatters.js` shares number, currency, and UTC date formatting.

Search has one state value. Draft dates remain separate from applied query dates, so typing a search never submits unfinished date edits. Reusable controls accept values and callbacks rather than fetching data themselves.
