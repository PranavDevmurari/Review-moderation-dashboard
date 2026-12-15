# Moderation Dashboard – Frontend

React dashboard for moderators: list, view, edit, approve and reject product reviews. High-risk reviews are highlighted in red.

**Stack:** React 19 · TypeScript · Vite · Redux Toolkit · Material UI (MUI) · Axios (with interceptors) · React Hook Form · React Router

## Getting started

Requirements: Node.js 20.19+ (22 LTS recommended) and the backend running on `http://localhost:4000`.

```bash
npm install
cp .env.example .env      # VITE_API_BASE_URL=http://localhost:4000/api
npm run dev               # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 5173 |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | Type-check only |

## Features

- **Review list** with server-side pagination (page + rows per page are sent to the API), status filter and a "flagged only" switch that uses `GET /api/reviews/flagged?score_gt=...`
- Shows author, rating, short text, risk score and status; rows with risk score above 60 have a red background
- **Details dialog** with full text, all flags and the rejection reason
- **Edit** text and rating (risk score is recalculated by the server)
- **Approve** and **Reject** (with a required reason and quick-pick reasons)
- **Create review** page with validation and one-click example data to test the risk scoring
- Responsive: table on desktop, cards and full-screen dialogs on mobile

## How it works

- `src/api/axiosClient.ts` – axios instance. The **request interceptor** records the start time and logs requests in development. The **response interceptor** logs timings and converts every failure (validation error, 404, server down, timeout) into one `ApiError` shape: `{ message, statusCode, details }`.
- `src/store/reviewsSlice.ts` – Redux Toolkit slice with async thunks for every API call. Holds the current page, filters and the loaded page of reviews. Out-of-order responses are ignored, so clicking quickly through pages never shows the wrong page.
- `src/store/notificationSlice.ts` – success/error snackbar messages driven by the thunks.
- Forms use React Hook Form with the same rules as the backend (rating 1–5, text required, length limits). Backend validation errors are shown under the matching field.

## Project structure

```
src/
  api/          axios client with interceptors, review API calls
  components/   layout, table, mobile cards, dialogs, chips, filters, snackbar
  pages/        ReviewListPage, CreateReviewPage
  store/        Redux store, typed hooks, slices
  types/        shared TypeScript types
  utils/        risk level + formatting helpers, form rules, API error helper
  App.tsx       routes
  main.tsx      providers (Redux, MUI theme, router)
  theme.ts      MUI theme
```
