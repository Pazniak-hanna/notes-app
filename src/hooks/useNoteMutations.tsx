/* eslint-disable @typescript-eslint/no-unused-vars */
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createNote, updateNote, deleteNote } from "../api"
import type { Note } from "../types"

export const useCreateNote = () => {
    const queryClient = useQueryClient()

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
        }
    })
}

export const useDeleteNote = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => deleteNote(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ["notes"] })
            await queryClient.cancelQueries({ queryKey: ["allNotes"] })

            const previousAllNotes = queryClient.getQueryData(["allNotes"])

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

            return { previousAllNotes }
        },
        onError: (err, id, context) => {
            queryClient.setQueryData(["allNotes"], context?.previousAllNotes)
        },
        onSettled: () => {
            queryClient.invalidateQueries()
        }
    })
}

export const useUpdateNote = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Note> }) => {
            return updateNote(id, data)
        },
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ["notes"] })
            await queryClient.cancelQueries({ queryKey: ["allNotes"] })
            await queryClient.cancelQueries({ queryKey: ["note", id] })

            const previousAllNotes = queryClient.getQueryData(["allNotes"])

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

            return { previousAllNotes }
        },
        onError: (err, variables, context) => {
            //console.error("откатываем", err)
            queryClient.setQueryData(["allNotes"], context?.previousAllNotes)
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["notes"] })
            queryClient.invalidateQueries({ queryKey: ["allNotes"] })
            queryClient.invalidateQueries({ queryKey: ["note", variables.id] })
        }
    })
}