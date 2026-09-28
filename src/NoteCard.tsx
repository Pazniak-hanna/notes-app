import type { Note } from "./types"
import styles from "./NoteCard.module.css"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  return (
    <div className={styles.container}>
      <h2 className={styles.noMargin}>{note.title}</h2>
      <div className={styles.row}>
        <p className={styles.noMargin}>
          {note.createdAt.toLocaleDateString()}
        </p>
        <p className={styles.noMargin}>
          {note.hidden ? "Hidden" : "Visible"}
        </p>
        <p className={styles.noMargin}>
          {note.tags.join(", ")}
        </p>
      </div>
      <p className={styles.noMargin}>{note.content}</p>

      <button
        className={styles.button}
        onClick={() => onDelete(note.id)}
      >
        Delete note
      </button>
    </div>
  )
}
