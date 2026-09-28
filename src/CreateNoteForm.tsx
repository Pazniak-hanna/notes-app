import type { Note } from "./types"
import { useState } from "react"
import styles from "./NoteCard.module.css"

interface Props {
  onSubmit: (note: Note) => void
  submitting?: boolean
}

export default function CreateNoteForm({
  onSubmit,
  submitting,
}: Props) {
  const [title, setTitle] = useState("")
  const [titleError, setTitleError] = useState("")

  const [content, setContent] = useState("")
  const [hidden, setHidden] = useState(false)
  const [tags, setTags] = useState<string>("")

  const [contentError, setContentError] = useState("")
  const [tagsError, setTagsError] = useState("")

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    setTitleError("")
    setContentError("")
    setTagsError("")

    const currentTitle = title.trim()

    if (currentTitle.length === 0) {
      setTitleError("Title is required")
      return
    }
    if (currentTitle.length > 62) {
      setTitleError("Title must be 62 characters or less")
      return
    }
    if (content.length > 500) {
      setContentError(
        "Content must be 500 characters or less"
      )
      return
    }
    if (content.length === 0) {
      setContentError("Content  is required")
      return
    }
    const currentTags = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => !!tag)
    if (currentTags.length > 5) {
      setTagsError("You can only add pu to 5 tags")
      return
    }

    const note: Note = {
      id: Date.now().toString(),
      title,
      content: content,
      createdAt: new Date(),
      hidden,
      tags: currentTags,
    }

    onSubmit(note)
    setTitle("")
    setContent("")
    setHidden(false)
    setTitleError("")
    setTags("")
    setTagsError("")
    setContentError("")
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div>
        <input
          className={styles.input}
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {titleError && <p>{titleError}</p>}
      </div>
      <div>
        <textarea
          className={styles.textarea}
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        >
          {" "}
        </textarea>
        {contentError && <p>{contentError}</p>}
        <p className={styles.counter}>
          {content.length} / 500
        </p>
      </div>

      <div>
        <input
          className={styles.input}
          type="text"
          placeholder="Tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        ></input>
        {tagsError && <p>{tagsError}</p>}
      </div>

      <div>
        <label>
          <input
            className={styles.input}
            type="checkbox"
            checked={hidden}
            onChange={(e) => setHidden(e.target.checked)}
          ></input>
          Hidden
        </label>
      </div>

      <button
        className={styles.button}
        type="submit"
        disabled={submitting}
      >
        {submitting ? "Adding..." : "Add Note"}
      </button>
    </form>
  )
}
