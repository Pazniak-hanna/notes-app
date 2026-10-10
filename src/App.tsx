import { useState, useEffect} from "react"
import type { Note, NoteDTO, NoteFilters } from "./types"
import NoteCard from "./NoteCard"
import CreateNoteForm from "./CreateNoteForm"
import { mapNoteFromDTO } from "./utils"
import styles from "./NoteCard.module.css"
import NoteFilterForm from "./NoteFilterForm"

function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [allNotes, setAllNotes] = useState<Note[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [filters, setFilters] =  useState<NoteFilters>({
    showHidden: ()=>{},
    sort: (params) => {
      params.set("_sort", "-createdAt") 
    },
    showElderNotes:() => {},
    tags: () => {}
  })

  useEffect(() => {
    fetch("http://localhost:3000/notes")
      .then((res) => res.json())
      .then((data: NoteDTO[]) => {
        setAllNotes(data.map(mapNoteFromDTO))
      })
      .catch((err) => console.error(err))
  }, [notes.length])

  const availableTags: string[] = []
  allNotes.forEach((note) => {
    note.tags.forEach((tag) => {
      if (!availableTags.includes(tag)) {
        availableTags.push(tag)
      }
    })
  })

  const handleFilterChange = (filter: string, apply: (param: URLSearchParams) => void) => {
    setFilters((prev) => ({...prev,[filter]:apply}))
  }

  //console.log(filters)

  useEffect(() => {
        const params = new URLSearchParams()
        Object.values(filters).forEach((apply) => apply(params))

        fetch(`http://localhost:3000/notes?${params.toString()}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Сервер вернул ошибку ${res.status}`)
                }
                return res.json()
            })
            .then((data: NoteDTO[]) => {
                setNotes(data.map(mapNoteFromDTO))
            })
            .catch((err) => {
                setError(err.message === "Failed to fetch"
            ? "Не удалось подключиться к серверу."
            : err.message || "Что-то пошло не так")
            })
            .finally(() => {
                setLoading(false)
            })
    }, [filters])

  const handleSubmit = (note: Omit<Note, "id">) => {
        setSubmitting(true)
        setError(null)

        fetch("http://localhost:3000/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(note),
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Сервер вернул ошибку ${res.status}`)
                }
                return res.json()
            })
            .then((created: NoteDTO) => {
                setNotes((prev) => [mapNoteFromDTO(created),...prev])
                setAllNotes((prev) => [mapNoteFromDTO(created), ...prev])
            })
            .catch((err) => {
                setError(err.message || "Что-то пошло не так")
            })
            .finally(() => {
                setSubmitting(false)
            })
    }
  const handleDelete = (id: string) => {
        setError(null)

        fetch(`http://localhost:3000/notes/${id}`, { method: "DELETE" })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Сервер вернул ошибку ${res.status}`)
                }
                setNotes((prev) => prev.filter((note) => note.id !== id))
            })
            .catch((err) => {
                setError(err.message || "Что-то пошло не так")
            })
    }
    const filteredNotes = notes.filter((note) => {
        if (selectedTags.length === 0) return true
        return note.tags.some((tag) => selectedTags.includes(tag))
    })
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Notes</h1>
      <CreateNoteForm
        onSubmit={handleSubmit}
        submitting={submitting}
      />

      <NoteFilterForm 
        availableTags={availableTags} 
        onFilterChange={handleFilterChange} 
        onTagsChange={setSelectedTags}
      />

      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}

      {!loading && !error && filteredNotes.length === 0 && (
        <p>Заметок не найдено</p>
      )}

      {!loading &&
        !error &&
        filteredNotes.map((note) => (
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
