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
    const [showHidden, setShowHidden] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [showElderNotes, setShowElderNotes] = useState(false)
    const [perPage, setPerPage] = useState(10)

    const deleteMutation = useDeleteNote()
    const debouncedSearch = useDebounced(searchQuery, 500)

    const filters = useMemo(() => ({
        showHidden: (params: URLSearchParams) => {
            if (!showHidden) {
                params.set("hidden", "false")
            }
        },
        authorId: (params: URLSearchParams) => params.set("authorId", user?.id || ""),
        showElderNotes: (params: URLSearchParams) => {
            params.set("_sort", showElderNotes ? "createdAt" : "-createdAt")
        },
        tags: (params: URLSearchParams) => {
            if (selectedTags.length > 0) {
                const whereClause = {
                    or: selectedTags.map(tag => ({
                        tags: { contains: tag }
                    }))
                }
                params.set("_where", JSON.stringify(whereClause))
            }
        },
        search: (params: URLSearchParams) => {
            if (debouncedSearch) {
                params.set("title:contains", debouncedSearch)
            }
        },
        perPage: (params: URLSearchParams) => {
            params.set("_per_page", perPage.toString())
        }
    }), [showHidden, user?.id, selectedTags, debouncedSearch, showElderNotes, perPage])

    const { data: allNotes = [] } = useQuery<Note[]>({
        queryKey: ["allNotes", user?.id],
        queryFn: ({ signal }) => fetchAllNotes({
            signal,
            filters: {
                authorId: (params) => params.set("authorId", user?.id || ""),
            } as NoteFilters,
        }),
        enabled: !!user,
    })

    const availableTags = useMemo(() => {
        const uniqueTags = new Set<string>()
        allNotes.forEach((note) => {
            note.tags.forEach((tag) => uniqueTags.add(tag))
        })
        return Array.from(uniqueTags).sort()
    }, [allNotes])

    const handleFilterChange = (filter: string, apply: (param: URLSearchParams) => void) => {
        if (filter === "search") {
            const tempParams = new URLSearchParams()
            apply(tempParams)
            const searchValue = tempParams.get("title:contains") || ""
            setSearchQuery(searchValue)
        }
    }

    const handleDelete = useCallback((id: string) => {
        if (window.confirm("Are you sure?")) {
            deleteMutation.mutate(id)
        }
    }, [deleteMutation])

    const handleEdit = useCallback((id: string) => {
        navigate(`/notes/${id}/edit`)
    }, [navigate])

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
                <p className="text-gray-500 dark:text-gray-400 text-xl">Загрузка...</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4 mb-6">
            <Link to="/notes/new" className="self-start py-2 px-4 w-auto bg-orange-400 text-white rounded-md ">
                + Create Note
            </Link>

            {deleteMutation.isError && (
                <div className="w-full p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-md text-sm flex justify-between items-center">
                    <span>Не удалось удалить заметку.</span>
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
                showElderNotes={showElderNotes}
                setShowElderNotes={setShowElderNotes}
                perPage={perPage}
                setPerPage={setPerPage}
            />
            <NotesList
                filters={filters}
                selectedTags={selectedTags}
                onDelete={handleDelete}
                onEdit={handleEdit}
                showHidden={showHidden}
                searchQuery={debouncedSearch}
                showElderNotes={showElderNotes}
            />
        </div>
    )
}