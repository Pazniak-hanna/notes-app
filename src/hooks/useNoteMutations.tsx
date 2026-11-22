/* eslint-disable @typescript-eslint/no-unused-vars */
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createNote, updateNote, deleteNote } from "../api"
import type { Note } from "../types"
import { useToasterStore } from "../stores/toasterStore"


export const useCreateNote = () => {
    const queryClient = useQueryClient()
    const { addToast } = useToasterStore()

    return useMutation({
        mutationFn: (newNote: Omit<Note, "id">) => createNote(newNote),
        onMutate: async (newNote) => {
            await queryClient.cancelQueries({ queryKey: ["notes"] })
            await queryClient.cancelQueries({ queryKey: ["allNotes"] })

            const previousAllNotes = queryClient.getQueryData(["allNotes"])
            const tempId = `temp-${Date.now()}`
            const optimisticNote: Note = { ...newNote, id: tempId, createdAt: new Date() } as Note

            queryClient.setQueryData(["allNotes"], (old: unknown) => {
                if (!old) return [optimisticNote]
                return [optimisticNote, ...(Array.isArray(old) ? (old as Note[]) : [])]
            })

            return { previousAllNotes }
        },
        onError: (err, newNote, context) => {
            queryClient.setQueryData(["allNotes"], context?.previousAllNotes)
        },
        onSuccess: (data, newNote) => {
            queryClient.invalidateQueries({ queryKey: ["notes"] })
            queryClient.invalidateQueries({ queryKey: ["allNotes"] })

            console.log("🔥 ВЫЗЫВАЮ ТОСТ ДЛЯ:", newNote.title) // <-- ДОБАВЬ ЭТУ СТРОКУ

            addToast(`Заметка "${newNote.title}" создана`, "success")
        }
    })
}

export const useDeleteNote = () => {
    const queryClient = useQueryClient()
    const { addToast } = useToasterStore()

    return useMutation({
        mutationFn: (id: string) => deleteNote(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ["notes"] })
            await queryClient.cancelQueries({ queryKey: ["allNotes"] })

            const previousAllNotes = queryClient.getQueryData(["allNotes"])

            const noteToDelete = (Array.isArray(previousAllNotes) ? previousAllNotes : [])
                .find((note: Note) => note.id === id)
            const noteTitle = noteToDelete?.title || "Без названия"

            queryClient.setQueryData(["allNotes"], (old: unknown) => {
                if (!old) return old
                return (Array.isArray(old) ? (old as Note[]) : []).filter((note: Note) => note.id !== id)
            })

            queryClient.setQueriesData({ queryKey: ["notes"] }, (old: unknown) => {
                if (!old) return old
                const typedOld = old as { pages: { data: Note[] }[] }
                if (typedOld.pages) {
                    return {
                        ...typedOld,
                        pages: typedOld.pages.map((page) => ({
                            ...page,
                            data: page.data.filter((note: Note) => note.id !== id)
                        }))
                    }
                }
                return old
            })

            return { previousAllNotes, noteTitle }
        },
        onError: (err, id, context) => {
            queryClient.setQueryData(["allNotes"], context?.previousAllNotes)
            addToast(`Не удалось удалить заметку "${context?.noteTitle}"`, "error")
        },

        onSuccess: (data, id, context) => {
            console.log("✅ onSuccess СРАБОТАЛ, title:", context?.noteTitle) // ← ДОБАВЬ
            queryClient.invalidateQueries({ queryKey: ["notes"] })
            queryClient.invalidateQueries({ queryKey: ["allNotes"] })
            addToast(`Заметка "${context?.noteTitle}" удалена`, "success", 10000)
        }
    })
}

export const useUpdateNote = () => {
    const queryClient = useQueryClient()
    const { addToast } = useToasterStore()

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Note> }) => {
            return updateNote(id, data)
        },
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ["notes"] })
            await queryClient.cancelQueries({ queryKey: ["allNotes"] })
            await queryClient.cancelQueries({ queryKey: ["note", id] })

            const previousAllNotes = queryClient.getQueryData(["allNotes"])
            const previousNote = queryClient.getQueryData(["note", id])

            queryClient.setQueryData(["allNotes"], (old: unknown) => {
                if (!old) return old
                return (Array.isArray(old) ? (old as Note[]) : []).map((note: Note) =>
                    note.id === id ? { ...note, ...data } : note
                )
            })

            queryClient.setQueryData(["note", id], (old: unknown) => {
                if (!old) return old
                return { ...(old as Note), ...data }
            })

            queryClient.setQueriesData({ queryKey: ["notes"] }, (old: unknown) => {
                if (!old) return old

                const typedOld = old as { pages: { data: Note[] }[] }
                if (typedOld.pages) {
                    const newPages = typedOld.pages.map((page) => ({
                        ...page,
                        data: page.data.map((note: Note) => {
                            if (note.id === id) {
                                return { ...note, ...data }
                            }
                            return note
                        })
                    }))
                    return { ...typedOld, pages: newPages }
                }
                return old
            })

            return { previousAllNotes, previousNote }
        },
        onError: (err, variables, context) => {
            if (context?.previousAllNotes) {
                queryClient.setQueryData(["allNotes"], context.previousAllNotes)
            }
            if (context?.previousNote) {
                queryClient.setQueryData(["note", variables.id], context.previousNote)
            }
            addToast("Не удалось обновить заметку. Попробуйте снова.", "error")
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["notes"] })
            queryClient.invalidateQueries({ queryKey: ["allNotes"] })
            queryClient.invalidateQueries({ queryKey: ["note", variables.id] })

            const updatedTitle = (variables.data as any).title || "Заметка"
            addToast(`Заметка "${updatedTitle}" обновлена`, "success")
        }
    })
}