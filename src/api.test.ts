import { expect, test, describe, beforeEach, afterEach } from "vitest"
import { vitest } from "vitest"
import { buildFetchNotesParams, fetchNotes } from "./api"
import type { User, NoteDTO } from "./types"
import { mapNoteFromDTO } from "./utils"

function getMockNoteDTO(): NoteDTO {
    const now=new Date()
    return {
        id: "1",
        title: "Test Note",
        content: "Test Content",
        createdAt: now.toISOString(),
        authorId: "1",
        hidden: false,
        tags: "",
    }
}

function getMockUser(): User {
    return {
        id: "1",
        email: "test@test.com",
        password: "test",
    }
}

describe("buildFetchNotesParams", () => {
    let user: User = getMockUser()

    beforeEach(() => {
        user = getMockUser()
    })

    test("sets _page", () => {
        const params = buildFetchNotesParams(
            new URLSearchParams(),
            100,
            user
        )

        expect(params.get("_page")).toBe("100")
    })

    test("defaults _per_page to 2", () => {
        const params = buildFetchNotesParams(
            new URLSearchParams(),
            100,
            user
        )

        expect(params.get("_per_page")).toBe("2")
    })

    test("sets _per_page from filters", () => {
        const filters = new URLSearchParams()
        filters.set("per_page", "50")

        const params = buildFetchNotesParams(filters, 1, user)

        expect(params.get("_per_page")).toBe("50")
    })

    test("sets authorId", () => {
        const params = buildFetchNotesParams(
            new URLSearchParams(),
            100,
            user
        )

        expect(params.get("authorId")).toBe("1")
    })

    test("defaults _sort to -createdAt", () => {
        const params = buildFetchNotesParams(
            new URLSearchParams(),
            100,
            user
        )

        expect(params.get("_sort")).toBe("-createdAt")
    })

    test("sets _sort from filters", () => {
        const filters = new URLSearchParams()
        filters.set("sort", "createdAt")

        const params = buildFetchNotesParams(filters, 1, user)

        expect(params.get("_sort")).toBe("createdAt")
    })

    test("sets hidden=false when show_hidden is false", () => {
        const filters = new URLSearchParams()
        filters.set("show_hidden", "false")

        const params = buildFetchNotesParams(filters, 1, user)

        expect(params.get("hidden")).toBe("false")
    })

    test("does not set hidden when show_hidden is not false", () => {
        const params = buildFetchNotesParams(
            new URLSearchParams(),
            1,
            user
        )

        expect(params.get("hidden")).toBeNull()
    })

    test("builds _where for search", () => {
        const query = new URLSearchParams()
        query.set("search", "test")

        const params = buildFetchNotesParams(query, 100, user)
        const where = JSON.parse(params.get("_where") || "{}")

        expect(where).toEqual({
            or: [
                { title: { contains: "test" } },
                { content: { contains: "test" } },
            ],
        })
    })

    test("builds _where for tags", () => {
        const filters = new URLSearchParams()
        filters.set("tags", "react,study")

        const params = buildFetchNotesParams(filters, 1, user)
        const where = JSON.parse(params.get("_where") || "{}")

        expect(where).toEqual({
            or: [
                { tags: { contains: "react" } },
                { tags: { contains: "study" } },
            ],
        })
    })

    test("combines search and tags with AND", () => {
        const filters = new URLSearchParams()
        filters.set("search", "react")
        filters.set("tags", "study")

        const params = buildFetchNotesParams(filters, 1, user)
        const where = JSON.parse(params.get("_where") || "{}")

        expect(where).toEqual({
            and: [
                {
                    or: [
                        { title: { contains: "react" } },
                        { content: { contains: "react" } },
                    ],
                },
                {
                    or: [{ tags: { contains: "study" } }],
                },
            ],
        })
    })
})


describe("fetchNotes", () => {
    afterEach(() => {
        vitest.unstubAllGlobals()
    })

    test("returns valid notes", async () => {
        const noteDTO = getMockNoteDTO()
        const user = getMockUser()

       vitest.stubGlobal("fetch", async (url: string) => {
        expect(new URL(url).pathname).toBe("/notes")

        return {
                ok: true, 
                json: async () => ({
                    first: 1,
                    last: 1,
                    next: null,
                    prev: null,
                    items: 1,
                    pages: 1,
                    data: [noteDTO],
                }),
            }
        })

        const page = await fetchNotes({
            signal: new AbortController().signal,
            filters: new URLSearchParams(),
            page: 1,
            user,
        })

        expect(page.first).toBe(1)
        expect(page.last).toBe(1)
        expect(page.next).toBeNull()
        expect(page.prev).toBeNull()
        expect(page.items).toBe(1)
        expect(page.pages).toBe(1)
        expect(page.data).toEqual([mapNoteFromDTO(noteDTO)])
    })
})

test("throws error when server returns error", async () => {
    vitest.stubGlobal("fetch", async () => ({
        ok: false,
        status: 500,
    }))

    await expect(
        fetchNotes({
            signal: new AbortController().signal,
            filters: new URLSearchParams(),
            page: 1,
            user: getMockUser(),
        })
    ).rejects.toThrow("Сервер вернул ошибку 500")
})

test("does not build _where when search is empty", () => {
    const filters = new URLSearchParams()
    filters.set("search", "")

    const params = buildFetchNotesParams(filters, 1, getMockUser())

    expect(params.get("_where")).toBeNull()
})

test("does not build _where for tags when tags is empty", () => {
    const filters = new URLSearchParams()
    filters.set("tags", "")

    const params = buildFetchNotesParams(filters, 1, getMockUser())

    expect(params.get("_where")).toBeNull()
})

test("builds _where for single tag", () => {
    const filters = new URLSearchParams()
    filters.set("tags", "react")

    const params = buildFetchNotesParams(filters, 1, getMockUser())
    const where = JSON.parse(params.get("_where") || "{}")

    expect(where).toEqual({
        or: [{ tags: { contains: "react" } }],
    })
})

test("combines search, tags and show_hidden", () => {
    const filters = new URLSearchParams()
    filters.set("search", "react")
    filters.set("tags", "study,work")
    filters.set("show_hidden", "false")

    const params = buildFetchNotesParams(filters, 1, getMockUser())

    expect(params.get("hidden")).toBe("false")
    const where = JSON.parse(params.get("_where") || "{}")
    expect(where.and).toHaveLength(2)//search + tags
})

test("fetches notes with correct query params", async () => {
    let capturedUrl = ""
    vitest.stubGlobal("fetch", async (url: string) => {
        capturedUrl = url
        return { ok: true, json: async () => ({ data: [], pages: 0 }) }
    })

    await fetchNotes({
        signal: new AbortController().signal,
        filters: new URLSearchParams(),
        page: 5,
        user: getMockUser(),
    })

    const parsed = new URL(capturedUrl)
    expect(parsed.searchParams.get("_page")).toBe("5")
    expect(parsed.searchParams.get("authorId")).toBe("1")
})