import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export type ToastType = "success" | "error" | "info"

export interface Toast {
  id: string
  message: string
  type: ToastType
  duration: number
  createdAt: number
}

interface ToasterStore {
  toasts: Toast[]
  addToast: (message: string, type: ToastType, duration?: number) => void
  removeToast: (id: string) => void
}

export const useToasterStore = create<ToasterStore>()(
  persist(
    (set) => ({
      toasts: [],
      addToast: (message, type, duration = 4000) => {
        const id = Date.now().toString() + Math.random().toString(36).slice(2, 11)
        set((state) => ({
          toasts: [...state.toasts, { id, message, type, duration, createdAt: Date.now() }],
        }))
      },
      removeToast: (id) =>{
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
      },
    }),
    {
      name: "toasts",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)