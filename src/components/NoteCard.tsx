import { useFavoriteStore } from "../stores/favorites.state"
import type { Note } from "../types"
import { useNavigate } from "react-router"

interface Props {
  note: Note
  onDelete: (id: string) => void
  onEdit: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete
  , onEdit
}: Props) {
  const navigate = useNavigate()
  const toggleFavorite = useFavoriteStore((s) => s.toggleFavorite)
  const isFavorite = useFavoriteStore((state) =>
    state.noteIds.includes(note.id)
  )
  //console.log("note render", note.id)
  return (
    <div onClick={() => navigate(`/notes/${note.id}`)}
      className={`p-3 border rounded-md ${note.hidden ? "opacity-50" : ""}`}>
      <div className="flex gap-2 justify-between items-center">
        <h2 className="text-lg font-bold">{note.title}</h2>
        <button
          onClick={(e) => {
            e.stopPropagation()
            toggleFavorite(note.id)
          }}
          className="text-3xl"
        >
          {isFavorite ? "★" : "☆"}
        </button>
      </div>

      <div className="flex gap-2 items-center">
        <div className="flex gap-1 mt-4">
          {note.createdAt.toLocaleDateString()}
        </div>
        <div className="flex gap-1 mt-4">
          {note.tags.map((tag) => (
            <span key={tag} className="border rounded-md px-2 py-0.5 text-gray-700">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-1 mt-4">

        <button
          type="button"

          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation();
            onDelete(note.id)
          }}
          className="w-1/12 py-2  mt-2   text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
        >
          Delete
        </button>
        <button onClick={() => navigate(`/notes/${note.id}/`)}
          className="w-1/12 py-2  mt-2    text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
        >
          Open note
        </button>
        <button onClick={() => onEdit(note.id)}
          className="w-1/12 py-2  mt-2    text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
        >
          Edit
        </button>
      </div>
    </div>
  )
}
