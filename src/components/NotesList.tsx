import { useInfiniteQuery } from "@tanstack/react-query"
import type { NoteFilters } from "../types"
import { fetchNotes } from "../api"
import NoteCard from "./NoteCard"

interface Props {
    filters: NoteFilters
    selectedTags: string[]
    sortOrder: 'newest' | 'oldest'
    onDelete: (id: string) => void
    onEdit: (id: string) => void
    showHidden: boolean
}

export default function NotesList({
    filters,
    selectedTags,
    sortOrder,
    onDelete,
    onEdit,
    showHidden
}: Props) {
    const {
        isLoading,
        error,
        data: notes,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useInfiniteQuery({
        queryKey: ["notes", filters, selectedTags, sortOrder, showHidden],
        queryFn: ({ signal, pageParam = 1 }) =>
            fetchNotes({
                signal,
                filters,
                page: pageParam as number
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => lastPage.next,
    })

    if (isLoading) {
        return <div>Loading...</div>
    }
    if (error) {
        return <div>Error: {error.message}</div>
    }

    const allFetchedNotes = notes ? notes.pages.flatMap(page => page.data) : []

    const filteredNotes = allFetchedNotes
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


    if (filteredNotes.length === 0) {
        return <p className="text-center text-gray-500 py-4">No notes found</p>
    }

    return (
        <div className="flex flex-col gap-4">
            {filteredNotes.map((note) => (
                <div key={note.id} className="hover:bg-amber-50 rounded-md transition-colors">
                    <NoteCard
                        note={note}
                        onDelete={onDelete}
                        onEdit={onEdit}
                    />
                </div>
            ))}
            {hasNextPage && (
                <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="mt-4 py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white rounded-md disabled:opacity-50 transition-colors"
                >
                    {isFetchingNextPage ? "Loading more..." : "Load more notes"}
                </button>
            )}

        </div>
    )
}
