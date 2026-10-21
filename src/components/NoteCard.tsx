import type { Note } from "../types"


interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  return (
    <div className={`p-3 border rounded-md $ {note.hiddenm ? "opacity-50":""}`}>
      <h2 className="text-lg font-bold">{note.title}</h2>
      <div className="flex gap-2 items-center">
        <p className="no-margin">
          {note.createdAt.toLocaleDateString()}
        </p>
        {note.tags.map((tag) => (
          <span key={tag} className="border rounded-md px-2 py-1 taxt-gray-700">
            {tag}
          </span>
        ))}
        <p className="">
          {note.tags.join(", ")}
        </p>
      </div>
      <p className="">{note.content}</p>

      <button
        onClick={() => onDelete(note.id)}
      >
        Delete note
      </button>
    </div>
  )
}
