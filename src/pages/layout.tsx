import { Link, Outlet, useLocation, useNavigate } from "react-router"
import { useEffect } from "react"
import { useAuthStore, useHasHydrated } from "../stores/auth.state"

export default function Layout() {
    const user = useAuthStore((s) => s.user)
    const logout = useAuthStore((s) => s.logout)
    const navigate = useNavigate()
    const location = useLocation()
    const isHydrated = useHasHydrated()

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
            <div className="min-h-screen flex items-center justify-center bg-white">
                <p className="text-gray-500 text-xl">Загрузка приложения...</p>
            </div>
        )
    }

    return (
        <>
            <header className="bg-orange-100 p-4 md:p-4 lg:p-6 flex items-center justify-between">
                <div>
                    <Link className="text-3xl font-bold px-5" to="/">Notes</Link>
                </div>
                <div>
                    <button
                        type="button"
                        className="py-2 px-2 mt-2 bg-orange-300 hover:bg-orange-600 rounded-md"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </header>
            <main className="p-4 md:p-8 lg:p-12">
                <Outlet />
            </main>
        </>
    )
}