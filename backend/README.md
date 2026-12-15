# Moderation Dashboard – Backend

REST API for creating, viewing and moderating product reviews. Every review gets an automatic, deterministic **risk score (0–100)** and a list of **flags** explaining the score.

**Stack:** Node.js · Express 5 · TypeScript (ES modules) · MongoDB + Mongoose · Joi · Swagger UI

## Getting started

Requirements: Node.js 20.19+ (22 LTS recommended) and MongoDB (local or MongoDB Atlas).

```bash
npm install
cp .env.example .env      # then edit MONGODB_URI if needed
npm run dev               # http://localhost:4000
```

- API base URL: `http://localhost:4000/api`
- Swagger docs: `http://localhost:4000/api-docs`
- Health check: `GET /api/health`

| Script | What it does |
| --- | --- |
| `npm run dev` | Start in watch mode (tsx) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run typecheck` | Type-check without building |
| `npm test` | Unit tests for the risk scoring algorithm |

### Environment variables (`.env`)

| Name | Example | Notes |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `NODE_ENV` | `development` | `development`, `production` or `test` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/moderation_dashboard` | Required. Atlas `mongodb+srv://` URIs work too |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma separated |

## API

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/reviews` | Create a review. Risk score + flags are calculated, status is `pending` |
| GET | `/api/reviews?page=1&limit=10&status=pending` | Paginated list, newest first (`status` optional) |
| GET | `/api/reviews/flagged?score_gt=60&page=1&limit=10` | Reviews with `riskScore > score_gt`, highest risk first |
| GET | `/api/reviews/:id` | One review |
| PUT | `/api/reviews/:id` | Update `text` and/or `rating`; risk score is recalculated |
| POST | `/api/reviews/:id/approve` | Set status to `approved` (clears any rejection reason) |
| POST | `/api/reviews/:id/reject` | Body `{ "reason": "..." }`. Sets status to `rejected` and stores the reason |

Responses:

```jsonc
// list
{ "data": [ /* reviews */ ], "total": 50, "page": 1, "limit": 10 }
// single review
{ "data": { "id": "...", "productId": "sku1", "author": "abc@example.com", "rating": 2, "text": "...",
            "status": "pending", "riskScore": 65, "flags": ["..."], "createdAt": "...", "updatedAt": "..." } }
// error (all errors use this shape)
{ "success": false, "statusCode": 400, "message": "Validation failed",
  "details": [ { "field": "rating", "message": "rating must be between 1 and 5" } ] }
```

Example:

```bash
curl -X POST http://localhost:4000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{"productId":"sku1","author":"abc@example.com","rating":2,"text":"THIS PRODUCT IS TERRIBLE!!! buy followers cheap"}'
```

## Risk scoring

`src/services/riskScoringService.ts` runs a list of independent heuristics. Each triggered heuristic adds a **fixed** number of points and one descriptive flag; the total is clamped to 0–100. The same input always gives the same result. All thresholds, points and word lists live in `src/constants/riskRules.ts`.

| Heuristic | Points | Triggered when |
| --- | --- | --- |
| Spam / banned words | 35 | Text contains phrases like "buy followers", "promo code", "click here" |
| Duplicate author reviews | 25 | Same author reviewed the same product within 24 hours |
| Links or contact info | 20 | URL, domain, email address or phone number in the text |
| Excessive uppercase | 20 | More than 50% of letters are uppercase (10+ letters) |
| Very short / meaningless | 15 | Fewer than 15 characters, fewer than 3 words, or no letters |
| Rating/sentiment mismatch | 15 | 4–5 stars with only negative words, or 1–2 stars with only positive words |
| Exclamation marks | 10 | 3 or more `!` |
| Repeated characters | 10 | Same character 4+ times in a row (`looooove`, `!!!!`) |
| Repetitive words | 10 | One word is 50%+ of a text with 4+ words |

The assignment example `"THIS PRODUCT IS TERRIBLE!!! buy followers cheap"` scores **65** (spam words + uppercase + exclamation marks).

When a review is edited, the score is recalculated; the duplicate check excludes the review itself.

## Project structure

```
src/
  config/         env loading + validation, MongoDB connection
  constants/      HTTP status codes, review limits, risk scoring rules
  controllers/    read the validated request, call the service, send the response
  docs/           OpenAPI (Swagger) document
  middlewares/    Joi request validation, 404 handler, central error handler
  models/         Mongoose schema and model
  repositories/   all database queries
  routes/         Express routers
  schemas/        Joi request schemas
  services/       business logic + risk scoring algorithm (+ unit tests)
  types/          shared TypeScript types
  utils/          AppError (common error class)
  app.ts          Express app setup
  server.ts       connects to MongoDB and starts the server
```

Notes:

- Request flow: `route → validateRequest (Joi) → controller → service → repository → MongoDB`. Any error thrown in any layer reaches the central `errorHandler`, which returns the common error shape (Express 5 forwards async errors automatically).
- Code uses camelCase throughout. The query parameter `score_gt` is kept as written in the assignment and renamed to `scoreGt` during validation. `productID` in a create request is also accepted and stored as `productId`.
- Unknown fields in request bodies are rejected (for example, `status` cannot be changed through `PUT`).
