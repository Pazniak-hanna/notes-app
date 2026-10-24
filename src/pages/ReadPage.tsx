import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router"
import type { Note, NoteDTO } from "../types"
import { mapNoteFromDTO } from "../utils"
import { useAuthContext } from "../hooks/useAuthContext"

export default function NoteViewPage() {
    const { id } = useParams<{ id: string }>()
    const { user } = useAuthContext()
    const navigate = useNavigate()

    const [note, setNote] = useState<Note | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!id) return

        fetch(`http://localhost:3000/notes/${id}`)
            .then((res) => {
                if (!res.ok) throw new Error("Заметка не найдена")
                return res.json()
            })
            .then((data: NoteDTO) => {
                const mappedNote = mapNoteFromDTO(data)

                setNote(mappedNote)
            })
            .catch((err) => {
                console.error(err)
                setError(err.message || "Ошибка загрузки")
            })
            .finally(() => {
                setLoading(false)
            })
    }, [id, user])

    const handleDelete = () => {
        if (!note || !window.confirm("Удалить эту заметку?")) return

        fetch(`http://localhost:3000/notes/${note.id}`, { method: "DELETE" })
            .then((res) => {
                if (!res.ok) throw new Error("Ошибка удаления")
                navigate("/notes")
            })
            .catch((err) => alert(err.message))
    }

    if (loading) return <div className="p-8 text-center text-gray-500">Loading note...</div>
    if (error) return (
        <div className="p-8 text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Link to="/notes" className="text-orange-500 hover:underline">Back to all notes</Link>
        </div>
    )
    if (!note) return null

    return (
        <div className="max-w-3xl mx-auto p-4">
            <Link to="/notes" className="w-full block py-2 px-2 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center mb-4">
                Back to notes
            </Link>

            <form className="w-full py-2 px-2 bg-orange-100 text-gray border-amber-500 border font-medium rounded-md transition-colors text-center">

                <h1 className="text-3xl font-bold">{note.title}</h1>
                <div className="text-sm text-gray-500 ">
                    Created: {note.createdAt.toLocaleDateString()} {note.createdAt.toLocaleTimeString()}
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

                <div className="flex gap-3 mt-8 pt-4 border-t border-gray-200">
                    <button
                        onClick={() => navigate(`/notes/${note.id}/edit`)}
                        className="w-1/12 py-2  mt-2    text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
                    >
                        Edit
                    </button>
                    <button
                        onClick={handleDelete}
                        className="w-1/12 py-2  mt-2    text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
                    >
                        Delete
                    </button>

                </div>
            </form >
        </div >
    )
}