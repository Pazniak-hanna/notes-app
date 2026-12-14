import { memo } from "react"
import { useFavoriteStore } from "../stores/favorites.state"
import { useToasterStore } from "../stores/toasterStore"
import type { Note } from "../types"
import { useNavigate } from "react-router"
import { useShallow } from "zustand/shallow"

interface Props {
  note: Note
  onDelete: (id: string) => void
  onEdit: (id: string) => void
}

const localeRu = new Intl.Locale("ru-RU")

const NoteCard = memo(function NoteCard({
  note,
  onDelete
  , onEdit
}: Props) {
  const navigate = useNavigate()
  const toggleFavorite = useFavoriteStore((s) => s.toggleFavorite)
  const isFavorite = useFavoriteStore(
    useShallow((state) => state.noteIds.includes(note.id))
  )
  const addToast = useToasterStore((s) => s.addToast)
  //console.log("note render", note.id)
  return (
    <div
      data-testid="note-card"
      onClick={() => navigate(`/notes/${note.id}`)}
      className={`p-3 border rounded-md cursor-pointer transition-colors 
        ${note.hidden ? "opacity-50" : ""} 
        bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:bg-amber-50 dark:hover:bg-gray-800`}
    >
      <div className="flex gap-2 justify-between items-center">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{note.title}</h2>
        <button
          data-testid={`favorite-btn-${note.id}`}
          type="button"

          onClick={(e) => {
            e.stopPropagation()
            toggleFavorite(note.id)
            if (isFavorite) {
              addToast(`Заметка "${note.title}" удалена из избранных`, "info")
            } else {
              addToast(`Заметка "${note.title}" отмечена как избранная`, "info")
            }

          }}
          className="text-3xl text-yellow-500 hover:scale-110 transition-transform"
        >
          {isFavorite ? "★" : "☆"}
        </button>
      </div>

      <div className="flex flex-col gap-2 mt-4">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {new Date(note.createdAt).toLocaleString(localeRu)}
        </div>
        <div className="flex flex-wrap gap-1">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="border rounded-md px-2 py-0.5 text-xs text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onDelete(note.id)
          }
          }
          className="flex-1 py-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); navigate(`/notes/${note.id}/`) }}
          className="flex-1 py-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
        >
          Open note
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onEdit(note.id) }}
          className="flex-1 py-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
        >
          Edit
        </button>
      </div>
    </div>
  )
}
)

export default NoteCard