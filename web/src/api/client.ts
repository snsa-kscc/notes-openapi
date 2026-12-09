// The typed API client. Paths, params, bodies and responses all come from
// ../openapi.yaml via `pnpm gen:api` → schema.d.ts. Never edit schema.d.ts by hand.
import createFetchClient from 'openapi-fetch'
import createClient from 'openapi-react-query'
import type { components, paths } from './schema'

export const fetchClient = createFetchClient<paths>({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
})

// $api.useQuery('get', '/notes') / $api.useMutation('post', '/notes') — TanStack Query hooks.
export const $api = createClient(fetchClient)

export type Note = components['schemas']['Note']
export type NoteSummary = components['schemas']['NoteSummary']
