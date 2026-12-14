import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { loginUser } from "../api"
import type { User } from "../types"
import { useAuthStore } from "../stores/auth.state"

type LoginFormValues = {
    email: string
    password: string
}

export default function LoginPage() {
    const navigate = useNavigate()
    const login = useAuthStore((s) => s.login)

    const [loginError, setLoginError] = useState<string | null>(null)

    const { register, handleSubmit, formState: { isValid } } =
        useForm<LoginFormValues>({
            mode: "onBlur",
        })
    const loginMutation = useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) =>
            loginUser(email, password),
        onSuccess: (user: User) => {
            login(user)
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
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black p-4 transition-colors duration-300">
            <div className="w-full max-w-sm space-y-5 p-6 flex flex-col items-center bg-amber-100 dark:bg-gray-900 rounded-lg shadow-2xs transition-colors duration-300">
                <h1 className="block py-2 text-3xl font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Login
                </h1>
                <form onSubmit={handleSubmit(handleLogin)} className="w-full space-y-4">
                    <input
                        type="text"
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-orange-200 dark:border-gray-700 rounded-md focus:outline-none focus:border-orange-400 transition-colors"
                        placeholder="Email"
                        {...register("email", { required: true })}
                    />
                    <input
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-orange-200 dark:border-gray-700 rounded-md focus:outline-none focus:border-orange-400 transition-colors"
                        type="password"
                        placeholder="Password"
                        {...register("password", { required: true })}
                    />

                    {loginError && (
                        <p className="text-sm text-red-600 dark:text-red-400 text-center bg-red-50 dark:bg-red-900/30 p-2 rounded-md">
                            {loginError}
                        </p>
                    )}

                    <button
                        className="w-full py-2 px-2 mt-2 bg-orange-300 hover:bg-orange-600 text-gray-900 dark:text-white rounded-md transition-colors disabled:opacity-50"
                        title="submit"
                        disabled={loginMutation.isPending || !isValid}
                    >
                        {loginMutation.isPending ? "Logging in..." : "Login"}
                    </button>

                    <Link to="/register" className="flex justify-center text-sm text-gray-600 dark:text-gray-400">
                        Don't have an account? <span className="text-orange-500 dark:text-orange-400 font-medium hover:underline ml-1">Sign up</span>
                    </Link>
                </form>
            </div>
        </div>
    )
}