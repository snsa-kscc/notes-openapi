import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { $api } from '../../api/client'

export const Route = createFileRoute('/notes/$id')({ component: NotePage })

function NotePage() {
  const id = Number(Route.useParams().id)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const note = $api.useQuery('get', '/notes/{id}', { params: { path: { id } } })
  const remove = $api.useMutation('delete', '/notes/{id}', {
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['get', '/notes'] })
      await navigate({ to: '/' })
    },
  })

  if (note.isPending) return <p>Loading…</p>
  // The error is typed from the contract: here it's the NotFound body.
  if (note.isError)
    return <p role="alert">{note.error?.error === 'not_found' ? 'Note not found.' : "Couldn't load the note."}</p>

  return (
    <article>
      <h1>{note.data.title}</h1>
      <small>{new Date(note.data.created_at).toLocaleString()}</small>
      <p style={{ whiteSpace: 'pre-wrap' }}>{note.data.body}</p>
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() => {
          if (confirm('Delete this note?')) remove.mutate({ params: { path: { id } } })
        }}
      >
        {remove.isPending ? 'Deleting…' : 'Delete'}
      </button>
    </article>
  )
}
