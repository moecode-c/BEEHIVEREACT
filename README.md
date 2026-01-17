# BeeHive (React + Express)

This repo rebuilds the Angular frontend in React while keeping the existing Node/Express backend **unchanged**.

## Structure

- `backend/` – copied from the original project (do not edit)
- `frontend/` – new React (Vite) app

## Development

hello

1) Install dependencies:

```bash
npm run install:all
```

2) Start backend (port 3001) + React dev server (port 5173):

```bash
npm run dev
```

The React dev server proxies API requests to the backend:

- `GET /api/home`
- `GET /api/security`

## Production build (served by backend)

Build the React frontend:

```bash
npm run build
```

The Vite build output is written to `backend/frontend/dist/frontend`, which is the exact folder the backend already serves.

Then start the backend:

```bash
npm start
```
