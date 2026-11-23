import { useParams, useNavigate, Link } from "react-router"
import type { Note } from "../types"
import { useQuery } from "@tanstack/react-query"
import { fetchNote } from "../api"
import { useDeleteNote } from "../hooks/useNoteMutations"
import NotFoundPage from "./NotFoundPage"

const localRu = new Intl.Locale("ru-RU")

export default function ReadPage() {
    const { id } = useParams<{ id: string }>()
    const { isLoading, error, data: note } = useQuery<Note>({
        queryKey: ["note", id],
        queryFn: ({ signal }) => fetchNote({ signal, id: id! }),
        staleTime: 1000 * 60 * 5,
        enabled: !!id,
        retry: 1,
    })
    const navigate = useNavigate()
    const deleteMutation = useDeleteNote()

    const handleDelete = () => {
        if (!note) return
        if (window.confirm("Are you sure you want to delete this note?")) {
            deleteMutation.mutate(note.id, {
                onSuccess: () => {
                    navigate("/notes")
                }
            })
        }
    }

    if (isLoading) return <div className="p-8 text-center text-gray-500 dark:text-gray-400 bg-white dark:bg-black min-h-screen">Loading note...</div>
    if (error?.message.includes("404")) return <NotFoundPage />
    if (!note) return <div className="p-8 text-center text-gray-500 dark:text-gray-400 bg-white dark:bg-black min-h-screen">No note...</div>


    return (
        <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
            <div className="max-w-3xl mx-auto p-4">
                <Link
                    to="/notes"
                    className="w-full block py-2 px-2 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center mb-4"
                >
                    Back to notes
                </Link>

                <div className="w-full py-4 px-4 bg-orange-100 dark:bg-gray-900 border border-amber-500 dark:border-gray-700 font-medium rounded-md transition-colors duration-300">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {note.title}
                    </h1>

                    <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Created: {note.createdAt.toLocaleDateString(localRu)}{" "}
                        {note.createdAt.toLocaleTimeString(localRu)}
                    </div>

                    {note.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 justify-center mt-3">
                            {note.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="border rounded-md px-2 py-0.5 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 text-sm"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="prose max-w-none py-4 mt-4">
                        <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-200 leading-relaxed text-lg wrap-break-word max-w-full bg-white dark:bg-gray-800 border border-amber-500 dark:border-gray-700 text-left pl-4 pr-4 py-3 rounded-md transition-colors duration-300">
                            {note.content}
                        </div>
                    </div>

                    {deleteMutation.isError && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-md text-sm text-center flex justify-between items-center">
                            <span>Не удалось удалить заметку. Попробуйте снова.</span>
                            <button
                                onClick={() => deleteMutation.reset()}
                                className="font-bold text-lg leading-none ml-2 hover:text-red-900 dark:hover:text-red-200"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    <div className="flex gap-3 mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={() => navigate(`/notes/${note.id}/edit`)}
                            className="flex-1 py-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={deleteMutation.isPending}
                            className="flex-1 py-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors disabled:opacity-50"
                        >
                            {deleteMutation.isPending ? "Deleting..." : "Delete"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}