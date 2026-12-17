/* eslint-disable @tanstack/query/exhaustive-deps */
import { useCallback, useMemo } from "react"
import type { Note } from "../types"
import NoteFilterForm from "../components/NoteFilterForm"
import { Link, useNavigate, useSearchParams } from "react-router"
import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { fetchAllNotes, fetchNotes } from "../api"
import NotesList from "../components/NotesList"
import { useDeleteNote } from "../hooks/useNoteMutations"
import { useAuthStore } from "../stores/auth.state"
//import useDebounced from "../hooks/use-debounced"

export default function NotesPage() {
    const user = useAuthStore((s) => s.user)
    const navigate = useNavigate()
    const [filters, setFilters] = useSearchParams()
    const deleteMutation = useDeleteNote()

    //const debouncedFilters = useDebounced(filters, 500)

    const {
        isLoading,
        error,
        data: notes,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["notes", filters.toString(), user?.id],
        queryFn: ({ signal, pageParam = 1 }) =>
            fetchNotes({
                signal,
                filters,
                user: user!,
                page: pageParam as number,
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => lastPage.next,
        enabled: !!user,
    })

    const { data: allNotes = [] } = useQuery<Note[]>({
        queryKey: ["allNotes", user?.id],
        queryFn: ({ signal }) =>
            fetchAllNotes({
                signal,
                filters: new URLSearchParams(),
                userId: user?.id || "",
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

    const handleDelete = useCallback(
        (id: string) => {
            if (window.confirm("Are you sure?")) deleteMutation.mutate(id)
        },
        [deleteMutation]
    )

    const handleEdit = useCallback(
        (id: string) => {
            navigate(`/notes/${id}/edit`)
        },
        [navigate]
    )

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
                <p className="text-gray-500 dark:text-gray-400 text-xl">Загрузка...</p>
            </div>
        )
    }

    if (isLoading)
        return <div className="p-8 text-center text-gray-500">Loading...</div>
    if (error)
        return <div className="p-8 text-center text-red-500">Error</div>

    const notesList = notes?.pages.flatMap((page) => page.data) ?? []

    return (
        <div className="flex flex-col gap-4 mb-6">
            <Link
                to="/notes/new"
                className="self-start py-2 px-4 bg-orange-400 text-white rounded-md hover:bg-orange-500 transition-colors"
            >
                + Create Note
            </Link>

            {deleteMutation.isError && (
                <div className="w-full p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-md text-sm flex justify-between items-center">
                    <span>Не удалось удалить заметку.</span>
                    <button
                        onClick={() => deleteMutation.reset()}
                        className="font-bold text-lg leading-none ml-2"
                    >
                        ×
                    </button>
                </div>
            )}

            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={availableTags}
            />

            <NotesList
                notes={notesList}
                onDelete={handleDelete}
                onEdit={handleEdit}
                isLoading={isLoading}
                error={error}
                fetchNextPage={fetchNextPage}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
            />
        </div>
    )
}