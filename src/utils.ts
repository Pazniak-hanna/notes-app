import type { Note, NoteDTO } from "./types"

export function mapNoteFromDTO(note: NoteDTO): Note {
  return {
    id: note.id,
    title: note.title,
    authorId:note.authorId,
    content: note.content,
    createdAt: new Date(note.createdAt),
    hidden: note.hidden,
    tags: note.tags,
  }
}
