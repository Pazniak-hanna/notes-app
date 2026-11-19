import { Link, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import notesIllustration from "../images/assets/308849.svg"

export default function HomePage() {
    const { user, setUser } = useAuthContext()
    const navigate = useNavigate()

    const handleLogout = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setUser(null as any)
        navigate("/")

    }

    return (
        <>
            <header className="bg-orange-100 p-4 md:p-4 lg:p-6 flex items-center justify-between">
                <Link className="text-3xl font-bold px-5" to="/">Home Page</Link>

                <div className="flex gap-2 ml-auto">
                    {user ? (
                        <>
                            <Link
                                className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
                                to="/notes"
                            >
                                My Notes
                            </Link>
                            <button
                                className="py-2 px-4 bg-red-400 hover:bg-red-500 text-white font-medium rounded-md transition-colors"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
                                to="/login"
                            >
                                Login
                            </Link>
                            <Link
                                className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
                                to="/register"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </header>

            <div className="w-full max-w-4xl mx-auto py-12 px-4 flex justify-center">
                <Link to="/notes">
                    <img
                        src={notesIllustration}
                        alt="Notes illustration"
                        className="w-1/2 h-auto opacity-50 mx-auto"
                    />
                </Link>
            </div>
        </>
    )
}