import { Link, Outlet, useLocation, useNavigate } from "react-router"
import { useEffect } from "react"
import { useAuthStore, useHasHydrated } from "../stores/auth.state"
import { useThemeStore } from "../stores/theme.state"

export default function Layout() {
    const user = useAuthStore((s) => s.user)
    const logout = useAuthStore((s) => s.logout)
    const navigate = useNavigate()
    const location = useLocation()
    const isHydrated = useHasHydrated()

    const theme = useThemeStore((s) => s.theme)
    const toggleTheme = useThemeStore((s) => s.toggleTheme)

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [theme])

    const handleLogout = () => {
        logout()
        navigate("/login", { replace: true })
    }

    useEffect(() => {
        if (isHydrated && !user && !["/", "/login", "/register"].includes(location.pathname)) {
            navigate("/login", { replace: true })
        }
    }, [isHydrated, user, navigate, location.pathname])

    if (!isHydrated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
                <p className="text-gray-500 dark:text-gray-400 text-xl">Загрузка приложения...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-white transition-colors duration-300">
            <header className="bg-orange-100 dark:bg-gray-900 p-4 md:p-4 lg:p-6 flex items-center justify-between border-b border-orange-200 dark:border-gray-800">
                <div>
                    <Link className="text-3xl font-bold px-5 text-gray-900 dark:text-white" to="/">Notes</Link>
                </div>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="py-2 px-3 bg-orange-300 hover:bg-orange-400 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md text-xl transition-colors"
                        aria-label="Переключить тему"
                    >
                        {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
                    </button>
                    <button
                        type="button"
                        className="py-2 px-3 bg-orange-300 hover:bg-orange-600 rounded-md text-gray-900 dark:text-white transition-colors"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </header>
            <main className="p-4 md:p-8 lg:p-12">
                <Outlet />
            </main>
        </div>
    )
}