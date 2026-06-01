# Frontend

Premium React + Vite + Tailwind frontend for the RAG PDF Question Answering backend.

## Local Development

1. Install dependencies in the `frontend` directory.
2. Copy `.env.example` to `.env`.
3. Set `VITE_API_BASE_URL` to your FastAPI backend.
4. Run the app with `npm run dev`.

Example:

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## UI Architecture

- `pages/DashboardPage.tsx` coordinates the full workspace.
- `components/layout/` contains the shell, sidebar, and header.
- `components/chat/` handles message rendering and the composer.
- `components/upload/` handles drag-and-drop PDF uploads and progress cards.
- `components/sources/` renders answer provenance and retrieval debug details.
- `services/api.ts` is the backend abstraction layer with optional mock responses.
- `hooks/useDashboard.ts` stores conversation, upload, and UI state with local persistence.

## Notes

- The frontend expects the backend endpoints `/health`, `/upload`, `/query`, and `/debug/retrieval`.
- If you need a demo-only mode, set `VITE_USE_MOCK_API=true`.
- The design defaults to a dark premium theme and is responsive from desktop to mobile.