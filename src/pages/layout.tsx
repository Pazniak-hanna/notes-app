import { Link, Outlet, useLocation, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import { useEffect } from "react"

export default function Layout() {
    const { user, setUser } = useAuthContext()
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        if (!user && location.pathname !== "/") {
            navigate("/login", { replace: true })
        }
    }, [user, navigate, location.pathname])

    const handleLogout = () => {
        navigate("/", { replace: true })
        setTimeout(() => {
            setUser(null)
        }, 50)
    }

    if (user === undefined) {
        return null
    }
    return (
        <>
            <header className="bg-orange-100 p-4 md:p-4 lg:p-6 flex items-center justify-between">
                <div>
                    <Link className="text-3xl font-bold px-5" to="/">Notes</Link>
                </div>
                <div>
                    <button className="w-1xl py-2 px-2 mt-2  bg-orange-300 hover:bg-orange-600 rounded-md" onClick={handleLogout}>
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