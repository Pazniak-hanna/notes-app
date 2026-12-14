import { describe, it, expect, afterEach, beforeEach } from "vitest"
import { vitest } from "vitest"
import {
    fetchAllNotes,
    fetchNote,
    deleteNote,
    updateNote,
    loginUser,
} from "./api"
import type { NoteDTO, User } from "./types"
import { mapNoteFromDTO } from "./utils"

function getMockNoteDTO(): NoteDTO {
    return {
        id: "1",
        authorId: "1",
        title: "Test Note",
        content: "Test Content",
        createdAt: "2026-01-01T00:00:00.000Z",
        hidden: false,
        tags: "",
    }
}

beforeEach(() => {
    vitest.stubEnv("VITE_API_URL", "http://localhost:3000")
})

afterEach(() => {
    vitest.unstubAllGlobals()
    vitest.unstubAllEnvs()
})

describe("fetchAllNotes", () => {
    it("returns mapped notes without filters", async () => {
        const noteDTO = getMockNoteDTO()
        vitest.stubGlobal("fetch", async (url: string) => {
            const parsed = new URL(url)
            expect(parsed.pathname).toBe("/notes")
            expect(parsed.searchParams.get("authorId")).toBe("1")

            return {
                ok: true,
                json: async () => [noteDTO],
            }
        })

        const notes = await fetchAllNotes({
            signal: new AbortController().signal,
            filters: new URLSearchParams(),
            userId: "1",
        })

        expect(notes).toEqual([mapNoteFromDTO(noteDTO)])
    })

    it("passes filters to API", async () => {
        let capturedUrl = ""
        vitest.stubGlobal("fetch", async (url: string) => {
            capturedUrl = url
            return { ok: true, json: async () => [] }
        })

        const filters = new URLSearchParams()
        filters.set("search", "react")
        filters.set("show_hidden", "false")

        await fetchAllNotes({
            signal: new AbortController().signal,
            filters,
            userId: "1",
        })

        const parsed = new URL(capturedUrl)
        expect(parsed.searchParams.get("search")).toBe("react")
        expect(parsed.searchParams.get("show_hidden")).toBe("false")
    })

    it("excludes authorId from filters to avoid override", async () => {
        let capturedUrl = ""
        vitest.stubGlobal("fetch", async (url: string) => {
            capturedUrl = url
            return { ok: true, json: async () => [] }
        })

        const filters = new URLSearchParams()
        filters.set("authorId", "999")

        await fetchAllNotes({
            signal: new AbortController().signal,
            filters,
            userId: "1",
        })

        const parsed = new URL(capturedUrl)
        expect(parsed.searchParams.get("authorId")).toBe("1")
    })

    it("returns empty array when no notes", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: true,
            json: async () => [],
        }))

        const notes = await fetchAllNotes({
            signal: new AbortController().signal,
            filters: new URLSearchParams(),
            userId: "1",
        })

        expect(notes).toEqual([])
    })
})

describe("fetchNote", () => {
    it("returns single mapped note", async () => {
        const noteDTO = getMockNoteDTO()
        vitest.stubGlobal("fetch", async (url: string) => {
            expect(new URL(url).pathname).toBe("/notes/1")
            return { ok: true, json: async () => noteDTO }
        })

        const note = await fetchNote({
            id: "1",
            signal: new AbortController().signal,
        })

        expect(note).toEqual(mapNoteFromDTO(noteDTO))
    })

    it("throws error when note not found", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: false,
            status: 404,
        }))

        await expect(
            fetchNote({ id: "999", signal: new AbortController().signal })
        ).rejects.toThrow("Сервер вернул ошибку 404")
    })
})

describe("deleteNote", () => {
    it("deletes note successfully", async () => {
        vitest.stubGlobal("fetch", async (url: string) => {
            expect(new URL(url).pathname).toBe("/notes/1")
            return { ok: true, status: 200 }
        })

        await deleteNote("1")
    })

    it("silently returns on 404", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: false,
            status: 404,
        }))

        await expect(deleteNote("999")).resolves.toBeUndefined()
    })

    it("throws error on other server errors", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: false,
            status: 500,
        }))

        await expect(deleteNote("1")).rejects.toThrow(
            "Сервер вернул ошибку 500"
        )
    })
})

describe("updateNote", () => {
    it("updates note and returns mapped result", async () => {
        const updatedDTO: NoteDTO = {
            ...getMockNoteDTO(),
            title: "Updated Title",
        }
        vitest.stubGlobal("fetch", async (url: string, options: RequestInit) => {
            expect(new URL(url).pathname).toBe("/notes/1")
            expect(options.method).toBe("PATCH")

            const body = JSON.parse(options.body as string)
            expect(body.title).toBe("Updated Title")

            return {
                ok: true,
                json: async () => updatedDTO,
            }
        })

        const note = await updateNote("1", { title: "Updated Title" })

        expect(note.title).toBe("Updated Title")
    })

    it("throws error when server returns error", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: false,
            status: 500,
        }))

        await expect(
            updateNote("1", { title: "Fail" })
        ).rejects.toThrow("Сервер вернул ошибку 500 при обновлении заметки")
    })
})

describe("loginUser", () => {
    it("returns user when credentials are valid", async () => {
        const user: User = {
            id: "1",
            email: "test@test.com",
            password: "test",
        }
        vitest.stubGlobal("fetch", async (url: string) => {
            const parsed = new URL(url)
            expect(parsed.pathname).toBe("/users")
            expect(parsed.searchParams.get("email")).toBe("test@test.com")

            return {
                ok: true,
                json: async () => [user],
            }
        })

        const result = await loginUser("test@test.com", "test")

        expect(result).toEqual(user)
    })

    it("throws error when user not found", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: true,
            json: async () => [],
        }))

        await expect(
            loginUser("unknown@test.com", "test")
        ).rejects.toThrow("Неверный email или пароль!")
    })

    it("throws error when password does not match", async () => {
        const user: User = {
            id: "1",
            email: "test@test.com",
            password: "test",
        }
        vitest.stubGlobal("fetch", async () => ({
            ok: true,
            json: async () => [user],
        }))

        await expect(
            loginUser("test@test.com", "wrong")
        ).rejects.toThrow("Неверный email или пароль!")
    })

    it("trims password before comparison", async () => {
        const user: User = {
            id: "1",
            email: "test@test.com",
            password: "test",
        }
        vitest.stubGlobal("fetch", async () => ({
            ok: true,
            json: async () => [user],
        }))

        const result = await loginUser("test@test.com", "  test  ")
        expect(result).toEqual(user)
    })

    it("throws error when server connection fails", async () => {
        vitest.stubGlobal("fetch", async () => ({
            ok: false,
        }))

        await expect(
            loginUser("test@test.com", "test")
        ).rejects.toThrow("Failed to connect to the server.")
    })
})