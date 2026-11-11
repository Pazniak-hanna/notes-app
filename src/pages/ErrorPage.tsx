import { useRouteError, Link } from "react-router"

export default function ErrorPage() {
    const error = useRouteError() as { status?: number; message?: string }
    const statusCode = error?.status || 500

    const getMessage = () => {
        if (statusCode === 403) return "Доступ запрещен"
        if (statusCode === 500) return "Внутренняя ошибка сервера"
        return "Произошла непредвиденная ошибка"
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <div className="w-full max-w-sm p-8 flex flex-col items-center bg-amber-100 rounded-lg shadow-lg text-center space-y-6">
                <h1 className="text-8xl font-bold text-red-500 leading-none">
                    {statusCode}
                </h1>
                <div className="space-y-2">
                    <h2 className="text-2xl font-medium text-gray-700">
                        {getMessage()}
                    </h2>
                    <p className="text-gray-600 text-sm">
                        Пожалуйста, попробуйте позже или вернитесь на главную страницу.
                    </p>
                </div>
                <Link
                    to="/"
                    className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
                >
                    На главную
                </Link>
            </div>
        </div>
    )
}