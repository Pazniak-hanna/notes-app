import { useState } from "react"
import type { Note, NoteFilters } from "../types"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext"
import { Link, useNavigate } from "react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchAllNotes, deleteNote } from "../api"
import NotesList from "../components/NotesList"

export default function NotesPage() {
    const { user } = useAuthContext()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const [selectedTags, setSelectedTags] = useState<string[]>([])

    const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
    const [showHidden, setShowHidden] = useState(true)

    const [deleteError, setDeleteError] = useState<string | null>(null)

    const [filters, setFilters] = useState<NoteFilters>({
        showHidden: () => { },
        sort: (params) => {
            params.set("_sort", "-createdAt")
        },
        authorId: (params) => params.set("authorId", user!.id),
        showElderNotes: () => { },
        tags: () => { }
    })

    const { data: allNotes = [] } = useQuery<Note[]>({
        queryKey: ["allNotes"],
        queryFn: ({ signal }) => fetchAllNotes({ signal }),
    })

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

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this note?")) {
            return
        }
        setDeleteError(null)

        try {
            await deleteNote(id)

            queryClient.invalidateQueries({ queryKey: ["notes"] })
            queryClient.invalidateQueries({ queryKey: ["allNotes"] })
        } catch (err: unknown) {
            const errorMessage = err instanceof Error
                ? err.message
                : "Не удалось удалить заметку"
            setDeleteError(errorMessage)
        }
    }

    const handleEdit = (id: string) => {
        navigate(`/notes/${id}/edit`)
    }

    return (
        <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <Link className="py-2 px-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
                    to="/notes/new">
                    + Create Note
                </Link>
            </div>

            {deleteError && (
                <div className="w-full p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm flex justify-between items-center">
                    <span>{deleteError}</span>
                    <button onClick={() => setDeleteError(null)} className="font-bold text-lg leading-none ml-2">×</button>
                </div>
            )}

            <NoteFilterForm
                availableTags={availableTags}
                selectedTags={selectedTags}
                onFilterChange={handleFilterChange}
                onTagsChange={setSelectedTags}
                showHidden={showHidden}
                setShowHidden={setShowHidden}
            />
            <NotesList
                filters={filters}
                selectedTags={selectedTags}
                sortOrder={sortOrder}
                onDelete={handleDelete}
                onEdit={handleEdit}
                showHidden={showHidden}
            />
        </div>
    )
}
