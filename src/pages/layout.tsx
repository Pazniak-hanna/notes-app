import { Link, Outlet, useLocation, useNavigate } from "react-router"
import { useEffect } from "react"
import { useAuthStore } from "../stores/auth.state"
import { useThemeStore } from "../stores/theme.state"

export default function Layout() {
    const user = useAuthStore((s) => s.user)
    const logout = useAuthStore((s) => s.logout)
    const navigate = useNavigate()
    const location = useLocation()

    const theme = useThemeStore((s) => s.theme)
    const toggleTheme = useThemeStore((s) => s.toggleTheme)

    const handleLogout = () => {
        logout()
        navigate("/login", { replace: true })
    }

    useEffect(() => {
        if (!user && !["/", "/login", "/register"].includes(location.pathname)) {
            navigate("/login", { replace: true })
        }
    }, [user, navigate, location.pathname])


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