import { useRouteError, Link, useLocation } from "react-router"

export default function ErrorPage() {
    const routerError = useRouteError() as { status?: number; statusText?: string; message?: string }

    const location = useLocation()
    const customMessage = location.state?.errorMessage

    const statusCode = customMessage ? 503 : (routerError?.status || 500)//?
    const message = customMessage || routerError?.statusText || routerError?.message || "Неизвестная ошибка"

    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <div className="w-full max-w-sm p-8 flex flex-col items-center bg-amber-100 rounded-lg shadow-lg text-center space-y-6">
                <h1 className="text-8xl font-bold text-red-500 leading-none">
                    {statusCode}
                </h1>
                <div className="space-y-2">
                    <h2 className="text-2xl font-medium text-gray-700">
                        Something went wrong
                    </h2>
                    <p className="text-gray-600 text-sm">
                        {message}
                    </p>
                </div>
                <Link to="/notes" className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center">
                    Back to notes
                </Link>
            </div>
        </div>
    )
}