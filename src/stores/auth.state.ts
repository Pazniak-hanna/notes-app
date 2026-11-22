import {create} from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../types'
import { useEffect, useState } from 'react'

interface AuthState{
    user: User | null
    login: (user: User) => void
    logout: () => void
}

export const useAuthStore= create<AuthState>()(
    persist(
        (set) => ({
        user: null,
        login: (user: User) => set({user}),
        logout: () => set({user: null}),
    }),
    {
        name: "auth",
    }
)
)
export const useHasHydrated = () => {
    const [hydrated, setHydrated] = useState(false)

    useEffect(() => {
        const unsubHydrate = useAuthStore.persist.onHydrate(() => setHydrated(false))
        const unsubFinishHydration = useAuthStore.persist.onFinishHydration(() => setHydrated(true))

        setHydrated(useAuthStore.persist.hasHydrated())

        return () => {
            unsubHydrate()
            unsubFinishHydration()
        }
    }, [])

    return hydrated
}