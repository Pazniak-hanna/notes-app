import type { Note, NoteDTO } from "./types"

export function mapNoteFromDTO(note: NoteDTO): Note {
  return {
    id: note.id,
    title: note.title,
    authorId: note.authorId,
    content: note.content,
    createdAt: new Date(note.createdAt),
    hidden: note.hidden,
    tags: note.tags
      ? note.tags.split(",").map(t => t.trim()).filter(Boolean)
      : [],
  }
}

export function mapNoteToDTO(note: Partial<Note>): Partial<NoteDTO> {
  return {
    ...note,
    createdAt: note.createdAt instanceof Date 
      ? note.createdAt.toISOString() 
      : note.createdAt,
    tags: Array.isArray(note.tags)
      ? note.tags.join(",")
      : note.tags,
  }
}