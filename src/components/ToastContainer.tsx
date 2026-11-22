import { useEffect } from "react"
import { useToasterStore, type Toast } from "../stores/toasterStore"

const icons = { success: "✓", error: "✗", info: "ℹ" }
const colors = {
  success: "bg-green-50 border-green-400 text-green-800",
  error: "bg-red-50 border-red-400 text-red-800",
  info: "bg-blue-50 border-blue-400 text-blue-800",
}

function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useToasterStore((s) => s.removeToast)

  useEffect(() => {
    const remaining = toast.duration - (Date.now() - toast.createdAt)
    if (remaining <= 0) {
      removeToast(toast.id)
      return
    }
    const timer = setTimeout(() => removeToast(toast.id), remaining)
    return () => clearTimeout(timer)
  }, [toast.id, toast.duration, toast.createdAt, removeToast])

  return (
    <div
      className={`pointer-events-auto flex items-center justify-between p-4 mb-2 border-l-4 rounded-lg shadow-lg ${colors[toast.type]}`}
      role="alert"
    >
      <div className="flex items-center gap-3">
        <span className="text-xl font-bold">{icons[toast.type]}</span>
        <span className="text-sm font-medium">{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={() => removeToast(toast.id)}
        className="ml-4 text-lg font-bold hover:opacity-70 transition-opacity"
        aria-label="Закрыть"
      >
        ×
      </button>
    </div>
  )
}

export default function ToastContainer() {
  const toasts = useToasterStore((s) => s.toasts)
  if (toasts.length === 0) return null
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col w-80 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}