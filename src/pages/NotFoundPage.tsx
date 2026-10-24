import { Link } from "react-router"

export default function NotFoundPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <div className="w-full max-w-sm p-8 flex flex-col items-center bg-amber-100 rounded-lg shadow-lg text-center space-y-6">
                <h1 className="text-8xl font-bold text-orange-500 leading-none">404</h1>
                <div className="space-y-2">
                    <h2 className="text-2xl font-medium text-gray-700">Page not found</h2>
                    <p className="text-gray-600 text-sm">Looks like you are lost. This page doesn't exist.</p>
                </div>
                <Link to="/notes" className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center">
                    Back to notes
                </Link>
            </div>
        </div>
    )
}