import { useInfiniteQuery } from "@tanstack/react-query"
import { fetchNotes } from "../api"
import NoteCard from "./NoteCard"
import { useAuthStore } from "../stores/auth.state"

interface Props {
    filters: URLSearchParams
    onDelete: (id: string) => void
    onEdit: (id: string) => void
}

export default function NotesList({ filters, onDelete, onEdit }: Props) {
    const user = useAuthStore((s) => s.user)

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
                userId: user?.id || "",
                page: pageParam as number,
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => lastPage.next,
        enabled: !!user,
    })

    if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>
    if (error) return <div className="p-8 text-center text-red-500">Error</div>

    const allNotes = notes?.pages.flatMap(page => page.data) ?? []

    if (allNotes.length === 0) {
        return <p className="text-center text-gray-500 py-4">No notes found</p>
    }

    return (
        <div className="flex flex-col gap-4">
            {allNotes.map((note) => (
                <div key={note.id} className="hover:bg-amber-50 rounded-md">
                    <NoteCard note={note} onDelete={onDelete} onEdit={onEdit} />
                </div>
            ))}
            {hasNextPage && (
                <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="mt-4 py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white rounded-md disabled:opacity-50"
                >
                    {isFetchingNextPage ? "Loading more..." : "Load more notes"}
                </button>
            )}
        </div>
    )
}