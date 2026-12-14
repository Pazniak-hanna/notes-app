import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useCreateNote, useDeleteNote, useUpdateNote } from "./useNoteMutations"
import * as api from "../api"
import { useToasterStore } from "../stores/toasterStore"
import type { Note } from "../types"

const baseNote: Note = {
    id: "note-1",
    authorId: "1",
    title: "План лекции",
    content: "Unit, Integration, E2E",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    hidden: false,
    tags: ["react", "vitest"],
}

vi.mock("../api", () => ({
    createNote: vi.fn(),
    updateNote: vi.fn(),
    deleteNote: vi.fn(),
}))

describe("useCreateNote", () => {
    let addToast: (message: string, type: string, duration?: number) => void

    beforeEach(() => {
        vi.clearAllMocks()
        addToast = vi.fn() as (message: string, type: string, duration?: number) => void
        useToasterStore.setState({ toasts: [], addToast })
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("creates note and shows success toast", async () => {
        const newNote = {
            authorId: "1",
            title: "Новая заметка",
            content: "Контент",
            createdAt: new Date(),
            hidden: false,
            tags: [],
        }
        vi.mocked(api.createNote).mockResolvedValue({
            ...newNote,
            id: "note-2",
        } as Note)

        const { result } = renderHook(() => useCreateNote(), {
            wrapper: createWrapper(),
        })

        await act(async () => {
            await result.current.mutateAsync(newNote)
        })

        expect(api.createNote).toHaveBeenCalledWith(newNote)
        await waitFor(() => {
            expect(addToast).toHaveBeenCalledWith(
                expect.stringContaining("создана"),
                "success"
            )
        })
    })

    it("shows error toast when creation fails", async () => {
        vi.mocked(api.createNote).mockRejectedValue(new Error("Server error"))

        const { result } = renderHook(() => useCreateNote(), {
            wrapper: createWrapper(),
        })

        await act(async () => {
            try {
                await result.current.mutateAsync({
                    authorId: "1",
                    title: "Fail",
                    content: "",
                    createdAt: new Date(),
                    hidden: false,
                    tags: [],
                })
            } catch {
                // ожидаемая ошибка
            }
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })
    })
})

describe("useDeleteNote", () => {
    let addToast: (message: string, type: string, duration?: number) => void

    beforeEach(() => {
        vi.clearAllMocks()
        addToast = vi.fn() as (message: string, type: string, duration?: number) => void
        useToasterStore.setState({ toasts: [], addToast })
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("deletes note and shows success toast", async () => {
        vi.mocked(api.deleteNote).mockResolvedValue(undefined)

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        })
        queryClient.setQueryData(["allNotes"], [baseNote])

        const wrapper = function Wrapper({ children }: { children: React.ReactNode }) {
            return (
                <QueryClientProvider client={queryClient}>
                    {children}
                </QueryClientProvider>
            )
        }

        const { result } = renderHook(() => useDeleteNote(), { wrapper })

        await act(async () => {
            await result.current.mutateAsync("note-1")
        })

        expect(api.deleteNote).toHaveBeenCalledWith("note-1")
        await waitFor(() => {
            expect(addToast).toHaveBeenCalledWith(
                expect.stringContaining("удалена"),
                "success",
                10000
            )
        })
    })

    it("shows error toast and rolls back on failure", async () => {
        vi.mocked(api.deleteNote).mockRejectedValue(new Error("Delete failed"))

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        })
        queryClient.setQueryData(["allNotes"], [baseNote])

        const wrapper = function Wrapper({ children }: { children: React.ReactNode }) {
            return (
                <QueryClientProvider client={queryClient}>
                    {children}
                </QueryClientProvider>
            )
        }

        const { result } = renderHook(() => useDeleteNote(), { wrapper })

        await act(async () => {
            try {
                await result.current.mutateAsync("note-1")
            } catch {
                // ожидаемая ошибка
            }
        })

        const notes = queryClient.getQueryData(["allNotes"]) as Note[]
        expect(notes).toHaveLength(1)
        expect(notes[0].id).toBe("note-1")
        await waitFor(() => {
            expect(addToast).toHaveBeenCalledWith(
                expect.stringContaining("Не удалось удалить"),
                "error"
            )
        })
    })
})

describe("useUpdateNote", () => {
    let addToast: (message: string, type: string, duration?: number) => void

    beforeEach(() => {
        vi.clearAllMocks()
        addToast = vi.fn() as (message: string, type: string, duration?: number) => void
        useToasterStore.setState({ toasts: [], addToast })
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("updates note and shows success toast", async () => {
        const updatedNote = { ...baseNote, title: "Обновлённый заголовок" }
        vi.mocked(api.updateNote).mockResolvedValue(updatedNote)

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        })
        queryClient.setQueryData(["allNotes"], [baseNote])

        const wrapper = function Wrapper({ children }: { children: React.ReactNode }) {
            return (
                <QueryClientProvider client={queryClient}>
                    {children}
                </QueryClientProvider>
            )
        }

        const { result } = renderHook(() => useUpdateNote(), { wrapper })

        await act(async () => {
            await result.current.mutateAsync({
                id: "note-1",
                data: { title: "Обновлённый заголовок" },
            })
        })

        expect(api.updateNote).toHaveBeenCalledWith("note-1", {
            title: "Обновлённый заголовок",
        })
        await waitFor(() => {
            expect(addToast).toHaveBeenCalledWith(
                expect.stringContaining("обновлена"),
                "success"
            )
        })
    })

    it("shows error toast and rolls back on failure", async () => {
        vi.mocked(api.updateNote).mockRejectedValue(new Error("Update failed"))

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        })
        queryClient.setQueryData(["allNotes"], [baseNote])

        const wrapper = function Wrapper({ children }: { children: React.ReactNode }) {
            return (
                <QueryClientProvider client={queryClient}>
                    {children}
                </QueryClientProvider>
            )
        }

        const { result } = renderHook(() => useUpdateNote(), { wrapper })

        await act(async () => {
            try {
                await result.current.mutateAsync({
                    id: "note-1",
                    data: { title: "Fail" },
                })
            } catch {
                // ожидаемая ошибка
            }
        })

        const notes = queryClient.getQueryData(["allNotes"]) as Note[]
        expect(notes[0].title).toBe("План лекции")
        await waitFor(() => {
            expect(addToast).toHaveBeenCalledWith(
                expect.stringContaining("Не удалось обновить"),
                "error"
            )
        })
    })
})

function createWrapper() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    })
    return function Wrapper({ children }: { children: React.ReactNode }) {
        return (
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        )
    }
}