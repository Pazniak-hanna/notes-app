import { Link, useNavigate } from "react-router"
import notesIllustrationLight from "../images/assets/308849.svg"
import notesIllustrationDark from "../images/assets/darkTheme.svg"
import { useAuthStore } from "../stores/auth.state"
import { useThemeStore } from "../stores/theme.state"

export default function HomePage() {
    const user = useAuthStore((s) => s.user)
    const logout = useAuthStore((s) => s.logout)
    const navigate = useNavigate()

    const theme = useThemeStore((s) => s.theme)

    const handleLogout = () => {
        logout()
        navigate("/")

    }

    return (
        <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
            <header className="bg-orange-100 dark:bg-gray-900 p-4 md:p-4 lg:p-6 flex items-center justify-between border-b border-orange-200 dark:border-gray-800 transition-colors duration-300">
                <Link className="text-3xl font-bold px-5 text-gray-900 dark:text-white" to="/">Home Page</Link>
                <div className="flex gap-2 ml-auto">
                    {user ? (
                        <>
                            <Link className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center" to="/notes">
                                My Notes
                            </Link>
                            <button className="py-2 px-4 bg-red-400 hover:bg-red-500 text-white font-medium rounded-md transition-colors" onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center" to="/login">
                                Login
                            </Link>
                            <Link className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center" to="/register">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </header>
            <div className="w-full max-w-4xl mx-auto py-12 px-4 flex justify-center">
                <Link to="/notes">
                    <img src={theme === "dark" ? notesIllustrationDark : notesIllustrationLight} alt="Notes illustration" className="w-1/2 h-auto opacity-50 mx-auto dark:opacity-70 transition-opacity" />
                </Link>
            </div>
        </div>
    )
}