import { useCallback, useMemo, useState } from "react"
import type { Note, NoteFilters } from "../types"
import NoteFilterForm from "../components/NoteFilterForm"
import { Link, useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { fetchAllNotes } from "../api"
import NotesList from "../components/NotesList"
import { useDeleteNote } from "../hooks/useNoteMutations"
import { useAuthStore } from "../stores/auth.state"
import useDebounced from "../hooks/use-debounced"


export default function NotesPage() {
    const user = useAuthStore((s) => s.user)

    const navigate = useNavigate()

    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
    const [showHidden, setShowHidden] = useState(true)

    const [searchQuery, setSearchQuery] = useState("")

    const deleteMutation = useDeleteNote()

    const [filters, setFilters] = useState<NoteFilters>({
        showHidden: () => { },
        sort: (params) => {
            params.set("_sort", "-createdAt")
        },
        authorId: (params) => params.set("authorId", user?.id || ""),
        showElderNotes: () => { },
        tags: () => { },
        search: () => { }
    })
    const debouncedSearch = useDebounced(searchQuery, 500)

    const { data: allNotes = [] } = useQuery<Note[]>({
        queryKey: ["allNotes"],
        queryFn: ({ signal }) => fetchAllNotes({ signal }),
        enabled: !!user,
    })

    const userNotes = useMemo(() => {
        if (!user) return []
        return allNotes.filter((note) => note.authorId === user.id)
    }, [allNotes, user])

    const availableTags = useMemo(() => {
        if (!user) return []

        const notesForTagCalculation = showHidden
            ? userNotes
            : userNotes.filter((note) => !note.hidden)

        const uniqueTags = new Set<string>()
        notesForTagCalculation.forEach((note) => {
            note.tags.forEach((tag) => {
                uniqueTags.add(tag)
            })
        })
        return Array.from(uniqueTags).sort()
    }, [userNotes, showHidden, user])

    const handleFilterChange = (filter: string, apply: (param: URLSearchParams) => void) => {
        setFilters((prev) => ({ ...prev, [filter]: apply }))

        if (filter === "sort") {
            const tempParams = new URLSearchParams()
            apply(tempParams)
            const sortValue = tempParams.get("_sort")
            setSortOrder(sortValue === "createdAt" ? "oldest" : "newest")
        }
        if (filter === "search") {
            const tempParams = new URLSearchParams()
            apply(tempParams)
            const searchValue = tempParams.get("title:contains") || ""
            setSearchQuery(searchValue)
        }
    }

    const handleDelete = useCallback((id: string) => {
        if (window.confirm("Are you sure you want to delete this note?")) {
            deleteMutation.mutate(id)
        }
    }, [deleteMutation])

    const handleEdit = useCallback((id: string) => {
        navigate(`/notes/${id}/edit`)
    }, [navigate])

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
                <p className="text-gray-500 dark:text-gray-400 text-xl">Загрузка данных пользователя...</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <Link
                    className="py-2 px-4 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
                    to="/notes/new"
                >
                    + Create Note
                </Link>
            </div>

            {deleteMutation.isError && (
                <div className="w-full p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-md text-sm flex justify-between items-center">
                    <span>Не удалось удалить заметку. Попробуйте снова.</span>
                    <button onClick={() => deleteMutation.reset()} className="font-bold text-lg leading-none ml-2">×</button>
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
                searchQuery={debouncedSearch}
            />
        </div>
    )
}
