import { useState, useEffect } from "react"
import type { Note, NoteDTO, NoteFilters } from "../types"
import NoteCard from "../components/NoteCard"
import { mapNoteFromDTO } from "../utils"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext"
import { Link, useNavigate } from "react-router"

export default function NotesPage() {
    const { user } = useAuthContext()
    const navigate = useNavigate()

    const [notes, setNotes] = useState<Note[]>([])
    const [allNotes, setAllNotes] = useState<Note[]>([])
    const [selectedTags, setSelectedTags] = useState<string[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
    const [showHidden, setShowHidden] = useState(true)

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
                    ? "Failed to connect to the server."
                    : err.message || "Something went wrong")
            })
            .finally(() => {
                setLoading(false)
            })
    }, [filters])

    const userNotes = allNotes.filter((note) => note.authorId === user?.id)

    const notesForTagCalculation = showHidden
        ? userNotes
        : userNotes.filter((note) => !note.hidden)

    const uniqueTags = new Set<string>()
    notesForTagCalculation.forEach((note) => {
        note.tags.forEach((tag) => {
            uniqueTags.add(tag)
        })
    })

    const availableTags = Array.from(uniqueTags).sort()

    const handleFilterChange = (filter: string, apply: (param: URLSearchParams) => void) => {
        setFilters((prev) => ({ ...prev, [filter]: apply }))

        if (filter === "sort") {
            const tempParams = new URLSearchParams()
            apply(tempParams)
            const sortValue = tempParams.get("_sort")
            setSortOrder(sortValue === "createdAt" ? "oldest" : "newest")
        }
    }

    const handleDelete = (id: string) => {
        if (!window.confirm("Are you sure you want to delete this note?")) {
            return
        }
        setError(null)

        fetch(`http://localhost:3000/notes/${id}`, { method: "DELETE" })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Сервер вернул ошибку ${res.status}`)
                }
                setNotes((prev) => prev.filter((note) => note.id !== id))
            })
            .catch((err) => {
                setError(err.message || "Something went wrong")
            })
    }

    const handleEdit = (id: string) => {
        navigate(`/notes/${id}/edit`)
    }


    const filteredNotes = notes
        .filter((note) => {
            if (selectedTags.length === 0) return true
            return note.tags.some((tag) => selectedTags.includes(tag))
        })
        .sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime()
            const dateB = new Date(b.createdAt).getTime()

            if (sortOrder === "newest") {
                if (dateB !== dateA) return dateB - dateA
            } else {
                if (dateA !== dateB) return dateA - dateB
            }

            if (selectedTags.length === 0) return 0

            const countA = selectedTags.filter((tag) => a.tags.includes(tag)).length
            const countB = selectedTags.filter((tag) => b.tags.includes(tag)).length

            return countB - countA
        })


    return (
        < div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <Link className="py-2 px-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
                    to="/notes/new">
                    + Create Note
                </Link>
            </div>
            <NoteFilterForm
                availableTags={availableTags}
                selectedTags={selectedTags}
                onFilterChange={handleFilterChange}
                onTagsChange={setSelectedTags}
                showHidden={showHidden}
                setShowHidden={setShowHidden}
            />

            {loading && <p>Loading...</p>}
            {error && <p>Error: {error}</p>}

            {!loading && !error && notes.length === 0 && (
                <p>No notes found</p>
            )}

            <div className="flex flex-col gap-4">{!loading &&
                !error &&
                filteredNotes.map((note) => (
                    <Link key={note.id} to={`/notes/${note.id}`} className="hover:bg-amber-100 rounded-md px-0 py-0">
                        <NoteCard
                            key={note.id}
                            note={note}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                        />
                    </Link >
                ))}
            </div>
        </div>
    )
}
