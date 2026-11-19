import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { loginUser } from "../api"
import type { User } from "../types"

type LoginFormValues = {
    email: string
    password: string
}

export default function LoginPage() {
    const navigate = useNavigate()
    const { setUser } = useAuthContext()

    const [loginError, setLoginError] = useState<string | null>(null)

    const { register, handleSubmit, formState: { isValid } } =
        useForm<LoginFormValues>({
            mode: "onBlur",
        })
    const loginMutation = useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) =>
            loginUser(email, password),
        onSuccess: (user: User) => {
            setUser(user)
            navigate("/notes")
        },
        onError: (error: Error) => {
            if (error.message.includes("connect to the server")) {
                navigate("/error", {
                    state: { errorMessage: "Failed to connect to the server." }
                })
            } else {
                setLoginError(error.message)
            }
        }
    })
    const handleLogin = (data: LoginFormValues) => {
        setLoginError(null)

        loginMutation.mutate({
            email: data.email.trim(),
            password: data.password.trim()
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

                    {loginError && (
                        <p className="text-sm text-red-600 text-center bg-red-50 p-2 rounded-md">
                            {loginError}
                        </p>
                    )}

                    <button className="w-full py-2 px-2 mt-2  bg-orange-300 hover:bg-orange-600 rounded-md"
                        title="submit" disabled={loginMutation.isPending || !isValid}>
                        {loginMutation.isPending ? "Logging in..." : "Login"}
                    </button>
                    <Link to="/register" className="flex justify-center text-sm text-gray-600">
                        Don't have an account? <span className="text-orange-500 font-medium hover:underline">Sign up</span>
                    </Link>
                </form>
            </div>
        </div>
    )
}