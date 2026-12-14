import NoteCard from "./NoteCard"
import type { Note } from "../types"

interface Props {
    notes: Note[]
    onDelete: (id: string) => void
    onEdit: (id: string) => void
    isLoading: boolean
    error: Error | null
    fetchNextPage: () => void
    hasNextPage: boolean
    isFetchingNextPage: boolean
}

export default function NotesList({
    notes,
    onDelete,
    onEdit,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
}: Props) {
    if (isLoading)
        return <div className="p-8 text-center text-gray-500">Loading...</div>
    if (error)
        return <div className="p-8 text-center text-red-500">{error.message}</div>

    if (notes.length === 0) {
        return <p className="text-center text-gray-500 py-4">No notes found</p>
    }

    return (
        <div className="flex flex-col gap-4">
            {notes.map((note) => (
                <div key={note.id} className="hover:bg-amber-50 rounded-md">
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
                    className="mt-4 py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white rounded-md disabled:opacity-50"
                >
                    {isFetchingNextPage ? "Loading more..." : "Load more notes"}
                </button>
            )}
        </div>
    )
}