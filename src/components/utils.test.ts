import { expect, test } from "vitest"
import type { Note, NoteDTO } from "../types"
import { mapNoteFromDTO, mapNoteToDTO } from "../utils"

test("maps dto to note", () => {
    const now=new Date()
    const noteDTO: NoteDTO = {
        id: "1",
        authorId: "1",
        title: "Test Title",
        content: "Test Content",
        createdAt: now.toISOString(),
        hidden: false,
        tags: "1,2",
    }

    const note = mapNoteFromDTO(noteDTO)

    expect(note.id).toBe(noteDTO.id)
    expect(note.authorId).toBe(noteDTO.authorId)
    expect(note.title).toBe(noteDTO.title)
    expect(note.content).toBe(noteDTO.content)
    expect(note.createdAt.getTime()).toBe(now.getTime())
    expect(note.hidden).toBe(noteDTO.hidden)
    expect(note.tags).toEqual(["1", "2"])
})

test("maps note to dto", () => {
    const note: Partial<Note> = {
        id: "1",
        authorId: "1",
        title: "Test Title",
        content: "Test Content",
        createdAt: new Date(),
        hidden: false,
        tags: ["1", "2"],
    }

    const dto = mapNoteToDTO(note)

    expect(dto.id).toBe(note.id)
    expect(dto.authorId).toBe(note.authorId)
    expect(dto.title).toBe(note.title)
    expect(dto.content).toBe(note.content)
    expect(dto.hidden).toBe(note.hidden)
    expect(dto.tags).toBe("1,2")
})


test("maps empty tags string to empty array", () => {
    const noteDTO: NoteDTO = {
        id: "1",
        authorId: "1",
        title: "Test",
        content: "Test",
        createdAt: new Date().toISOString(),
        hidden: false,
        tags: "",
    }

    const note = mapNoteFromDTO(noteDTO)

    expect(note.tags).toEqual([])
})

test("maps single tag string to array with one element", () => {
    const noteDTO: NoteDTO = {
        id: "1",
        authorId: "1",
        title: "Test",
        content: "Test",
        createdAt: new Date().toISOString(),
        hidden: false,
        tags: "react",
    }

    const note = mapNoteFromDTO(noteDTO)

    expect(note.tags).toEqual(["react"])
})