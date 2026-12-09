import { useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { $api } from '../api/client'

export const Route = createFileRoute('/')({ component: NotesIndex })

function NotesIndex() {
  const notes = $api.useQuery('get', '/notes')

  return (
    <>
      <h1>Notes</h1>
      <NewNoteForm />
      {notes.isPending ? (
        <p>Loading…</p>
      ) : notes.isError ? (
        <p role="alert">Couldn't load notes.</p>
      ) : notes.data.length === 0 ? (
        <p>No notes yet.</p>
      ) : (
        <ul>
          {notes.data.map((note) => (
            <li key={note.id}>
              <Link to="/notes/$id" params={{ id: String(note.id) }}>
                {note.title}
              </Link>{' '}
              <small>{new Date(note.created_at).toLocaleString()}</small>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function NewNoteForm() {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  // A "mutation": typed body in, typed note out, then refetch the list.
  const create = $api.useMutation('post', '/notes', {
    onSuccess: () => {
      setTitle('')
      setBody('')
      return queryClient.invalidateQueries({ queryKey: ['get', '/notes'] })
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        create.mutate({ body: { title, body } })
      }}
    >
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
      </label>
      <label>
        Body
        <textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={4} />
      </label>
      <button type="submit" disabled={create.isPending}>
        {create.isPending ? 'Saving…' : 'Add note'}
      </button>
      {create.isError && <p role="alert">Couldn't save the note.</p>}
    </form>
  )
}
