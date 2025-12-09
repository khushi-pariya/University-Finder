# University Finder (Express + React + JSON file storage)

Full‑stack demo that ingests university data from the Hipolabs API (with the provided JSON fallback), stores it in a local JSON file (no database), exposes search endpoints, and renders a React UI that filters by country/state-province and lets users download any university card as a JPEG.

## Prerequisites

- Node 18+

## Getting started

```bash
npm install --prefix backend
npm install --prefix frontend
```

### Run the API (Express + JSON file storage)

```bash
npm run dev --prefix backend
# API defaults to http://localhost:4000
```

On first start the server seeds a JSON file from the Hipolabs API; if that fails it falls back to the bundled `world_universities_and_domains.json`. Data is stored in `backend/data/universities.json`.

### Run the React app (Vite)

```bash
npm run dev --prefix frontend
```

By default the frontend proxies `/api` to `http://localhost:4000`. If you host the API elsewhere, set:

```bash
VITE_API_BASE_URL="https://your-api-host" npm run dev --prefix frontend
```

### Build + serve full stack

```bash
npm run build --prefix frontend
npm start --prefix backend
```

When the frontend is built, the backend will also serve `frontend/dist`.

## API quick reference

- `GET /api/health` – service status
- `GET /api/countries` – distinct country list
- `GET /api/provinces?country=Canada` – distinct provinces for a country
- `GET /api/universities?country=Canada&province=Ontario` – filtered universities

## Snapshots

A lightweight UI snapshot is included at `snapshots/sample-ui.svg`. Replace it with real screenshots after running the app if needed.

## Notes

- Storage is a JSON file (no MongoDB / SQL).
- Cards can be saved as JPEGs directly in the UI via `html-to-image`.

