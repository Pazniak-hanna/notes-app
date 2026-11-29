import {create} from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoriteState{
    noteIds: string[]
    toggleFavorite: (noteId: string) => void
}

export const useFavoriteStore= create<FavoriteState>()(
    persist(
        (set) => ({

        noteIds:[],
        toggleFavorite: (noteId: string) =>
            set((state) => ({
                noteIds: 
                state.noteIds.includes(noteId) 
                ? state.noteIds.filter(
                    (id) => id !== noteId
                ) 
                :[...state.noteIds, noteId]
            }))
    }),
    {
        name: "favorites",
    }
)
)