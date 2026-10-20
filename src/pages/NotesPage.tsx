import { useState, useEffect } from "react"
import type { Note, NoteDTO, NoteFilters } from "../types"
import NoteCard from "../components/NoteCard"
import CreateNoteForm from "../components/CreateNoteForm"
import { mapNoteFromDTO } from "../utils"
import styles from "../components/NoteCard.module.css"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext"

export default function NotesPage() {
    const { user } = useAuthContext()

    const [notes, setNotes] = useState<Note[]>([])
    const [allNotes, setAllNotes] = useState<Note[]>([])
    const [selectedTags, setSelectedTags] = useState<string[]>([])

    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [filters, setFilters] = useState<NoteFilters>({
        showHidden: () => { },
        sort: (params) => {
            params.set("_sort", "-createdAt")
        },
        authorId: (params) => params.set("authorId", user!.id),
        showElderNotes: () => { },
        tags: () => { }
    })

    useEffect(() => {
        fetch("http://localhost:3000/notes")
            .then((res) => res.json())
            .then((data: NoteDTO[]) => {
                setAllNotes(data.map(mapNoteFromDTO))
            })
            .catch((err) => console.error(err))
    }, [])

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

    const tagMap = new Map<string, boolean>()
    allNotes.forEach((note) => {
        note.tags.forEach((tag) => {
            tagMap.set(tag, true)
        })
    })

    const availableTags = Array.from(tagMap.keys())

    const handleFilterChange = (filter: string, apply: (param: URLSearchParams) => void) => {
        setFilters((prev) => ({ ...prev, [filter]: apply }))
    }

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
                setNotes((prev) => [mapNoteFromDTO(created), ...prev])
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
    }).sort((a, b) => {
        const countA = selectedTags.filter((tag) => a.tags.includes(tag)).length
        const countB = selectedTags.filter((tag) => b.tags.includes(tag)).length
        return countB - countA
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

            {!loading && !error && notes.length === 0 && (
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
