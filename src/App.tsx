import { useState, useEffect } from "react"
import type { Note, NoteDTO } from "./types"
import NoteCard from "./NoteCard"
import CreateNoteForm from "./CreateNoteForm"
import { mapNoteFromDTO } from "./utils"
import styles from "./NoteCard.module.css"

function App() {
  const [notes, setNotes] = useState<Note[]>([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch("http://localhost:5173/notes")
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return res.json()
        })
        .then((data: NoteDTO[]) =>
          setNotes(data.map(mapNoteFromDTO))
        )
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  const handleSubmit = (note: Note) => {
    setSubmitting(true)
    fetch("http://localhost:5173/notes", {
      method: "Post",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(note),
    })
      .then((res) => res.json())
      .then((note: NoteDTO) => {
        setTimeout(() => {
          setNotes((prev) => [
            ...prev,
            mapNoteFromDTO(note),
          ])
          setSubmitting(false)
        }, 1000)
      })
  }
  const handleDelete = (id: string) => {
    fetch(`http://localhost:5173/notes/${id}`, {
      method: "Delete",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete")
        setNotes((prev) =>
          prev.filter((note) => note.id !== id)
        )
      })
      .catch((err) => console.error(err))
  }
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Notes</h1>
      <CreateNoteForm
        onSubmit={handleSubmit}
        submitting={submitting}
      />
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {submitting && <p>Adding...</p>}
      {!loading &&
        !error &&
        notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onDelete={handleDelete}
          />
        ))}
    </div>
  )
}
export default App
