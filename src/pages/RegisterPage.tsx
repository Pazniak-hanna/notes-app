import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"

type RegisterFormValues = {
    email: string
    password: string
}

export default function RegisterPage() {
    const navigate = useNavigate()
    const { setUser } = useAuthContext()

    const { register, handleSubmit, formState: { isValid } } =
        useForm<RegisterFormValues>({
            mode: "onBlur",
        })

    const handleRegister = (data: RegisterFormValues) => {
        const email = encodeURIComponent(String(data.email).trim())
        fetch(`http://localhost:3000/users?email_eq=${email}`)
            .then((res) => res.json())
            .then((users) => {
                if (users.length > 0) {
                    alert("Пользователь с таким email уже существует!")
                } else {
                    return fetch("http://localhost:3000/users", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            email: String(data.email).trim(),
                            password: String(data.password),
                        }),
                    })
                        .then((res) => {
                            if (!res.ok) throw new Error("Ошибка сервера")
                            return res.json()
                        })
                        .then((newUser) => {
                            setUser(newUser)
                            navigate("/login")
                        })
                }
            })
            .catch(() => {
                navigate("/error", {
                    state: {
                        errorMessage: "Что-то пошло не так:("
                    }
                })
            })
    }



    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <div className="w-full max-w-sm space-y-5 p-6 flex flex-col items-center bg-amber-100 rounded-lg shadow-2xs">
                <label className="block py-2 text-3xl font-medium text-gray-700 mb-2">
                    Register page
                </label>
                <form onSubmit={handleSubmit(handleRegister)}>
                    <input type="text" className="w-full  px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                        placeholder="Email" {...register("email", { required: true })} />
                    <input className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                        type="password"
                        placeholder="Password" {...register("password", { required: true })} />
                    <button className="w-full py-2 px-2 mt-2  bg-orange-300 hover:bg-orange-600 rounded-md"
                        title="submit"
                        disabled={!isValid}>Register</button>
                    <Link to="/login" className="flex justify-center text-sm text-gray-600">
                        Already have an account? <span className="text-orange-500 font-medium hover:underline">Log in</span>
                    </Link>
                </form>

            </div>
        </div>
    )
}