import { useParams, useNavigate, Link } from "react-router"
import type { Note } from "../types"
import { useQuery } from "@tanstack/react-query"
import { deleteNote, fetchNote } from "../api"
import { useState } from "react"

const localRu = new Intl.Locale("ru-RU")

export default function ReadPage() {
    const { id } = useParams<{ id: string }>()
    const { isLoading, error, data: note } = useQuery<Note>({
        queryKey: ["note", id],
        queryFn: ({ signal }) => fetchNote({ signal, id: id! }),
        staleTime: 1000 * 60 * 5,
        enabled: !!id
    })
    const navigate = useNavigate()

    const [deleteError, setDeleteError] = useState<string | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const handleDelete = async () => {
        if (!note || !window.confirm("Are you sure you want to delete this note?")) return

        setDeleteError(null)
        setIsDeleting(true)

        try {
            await deleteNote(note.id)
            navigate("/notes", { replace: true })
        } catch (err: unknown) {
            const errorMessage = err instanceof Error
                ? err.message
                : "Не удалось удалить заметку"
            setDeleteError(errorMessage)
        } finally {
            setIsDeleting(false)
        }
    }

    if (isLoading) return <div className="p-8 text-center text-gray-500">Loading note...</div>
    if (error) {
        return (
            <div className="p-8 text-center text-gray-500">
                {error.message}
            </div>
        )
    }
    if (!note) return <div className="p-8 text-center text-gray-500">No note...</div>

    return (
        <div className="max-w-3xl mx-auto p-4">
            <Link to="/notes" className="w-full block py-2 px-2 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center mb-4">
                Back to notes
            </Link>

            <div className="w-full py-2 px-2 bg-orange-100 text-gray border-amber-500 border font-medium rounded-md transition-colors text-center">

                <h1 className="text-3xl font-bold">{note.title}</h1>
                <div className="text-sm text-gray-500 ">
                    Created: {note.createdAt.toLocaleDateString(localRu)} {note.createdAt.toLocaleTimeString(localRu)}
                </div>


                {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 justify-center">
                        {note.tags.map((tag) => (
                            <span key={tag} className="border rounded-md px-2 py-0.5 text-gray-700 text-sm">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}


                <div className="prose max-w-none py-2">
                    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed text-lg wrap-break-word  max-w-full  bg-white border border-amber-500 text-left pl-1">
                        {note.content}
                    </div>
                </div>

                {deleteError && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm text-center flex justify-between items-center">
                        <span>{deleteError}</span>
                        <button onClick={() => setDeleteError(null)} className="font-bold text-lg leading-none ml-2">×</button>
                    </div>
                )}

                <div className="flex gap-3 mt-8 pt-4 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={() => navigate(`/notes/${note.id}/edit`)}
                        className="w-1/12 py-2  mt-2    text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        className="w-1/12 py-2  mt-2    text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </button>

                </div>
            </div >
        </div >
    )
}