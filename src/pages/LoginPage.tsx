import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"

type LoginFormValues = {
    email: string
    password: string
}

export default function LoginPage() {
    const navigate = useNavigate()
    const { setUser } = useAuthContext()

    const { register, handleSubmit, formState: { isValid } } =
        useForm<LoginFormValues>({
            mode: "onBlur",
        })

    const handleLogin = (data: LoginFormValues) => {

        const params = new URLSearchParams()
        params.set("email", data.email.trim())
        params.set("password", data.password.trim())
        console.log(`http://localhost:3000/users?email=${data.email}`)
        fetch(`http://localhost:3000/users?email=${data.email}`, {})
            .then((res) => res.json())
            .then(([user]) => {
                if (user) {
                    if (user && String(user.password) === String(data.password).trim()) {
                        setUser(user)
                        navigate("/notes")
                    }
                } else {
                    alert("Неверный email или пароль!")
                }
            })
            .catch(() => {
                navigate("/error", {
                    state: {
                        errorMessage: "Failed to connect to the server."
                    }
                })
            })
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <div className="w-full max-w-sm space-y-5 p-6 flex flex-col items-center bg-amber-100 rounded-lg shadow-2xs">
                <label className="block py-2 text-3xl font-medium text-gray-700 mb-2">
                    Login page
                </label>
                <form onSubmit={handleSubmit(handleLogin)}>
                    <input type="text" className="w-full  px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                        placeholder="Email" {...register("email", { required: true })} />
                    <input className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                        type="password" placeholder="Password" {...register("password", { required: true })} />
                    <button className="w-full py-2 px-2 mt-2  bg-orange-300 hover:bg-orange-600 rounded-md"
                        title="submit" disabled={!isValid}>
                        Login
                    </button>
                    <Link to="/register" className="flex justify-center text-sm text-gray-600">
                        Don't have an account? <span className="text-orange-500 font-medium hover:underline">Sign up</span>
                    </Link>
                </form>
            </div>
        </div>
    )
}