# Notes: Rails API + TanStack Start, joined by OpenAPI

```
openapi.yaml   ← the contract (edit this first)
api/           ← Rails 8 API: implements it; Committee enforces it
web/           ← TanStack Start + TanStack Query: typed client generated from it
```

## Run

```bash
# API on :3000 (Ruby is pinned by mise.toml)
cd api && bin/rails db:prepare && bin/rails server -p 3000

# Web on :3001
cd web && pnpm install && pnpm dev
```

## Changing the API

1. Edit `openapi.yaml`.
2. `cd web && pnpm gen:api`: regenerates `src/api/schema.d.ts`; `pnpm typecheck` shows every call site to fix.
3. Update the Rails controller; `cd api && bin/rails test` fails until responses match the contract.

## How each side uses the contract

- **Rails**: `Committee::Middleware::RequestValidation` (config/application.rb) answers
  400 to any request that doesn't match, before a controller runs.
  `test/integration/notes_api_test.rb` checks every response with `assert_schema_conform`.
- **Web**: `src/api/client.ts` exposes `$api`:
  - query: `$api.useQuery('get', '/notes/{id}', { params: { path: { id } } })`
  - mutation: `$api.useMutation('post', '/notes')`, then invalidate `['get', '/notes']`

  Paths, params, bodies, responses and error bodies are all typed from the contract.

Another client (React Native, a second web app) points `openapi-typescript` at the same
`openapi.yaml` and gets the same typed hooks.

## Production notes

- CORS: set `WEB_ORIGINS` (comma-separated) on the API.
- Web: set `VITE_API_URL` to the API's URL at build time.
