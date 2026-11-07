import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import { AuthProvider } from "./hooks/useAuthContext"

import CreateNotePage from "./pages/CreateNotePage"
import Layout from "./pages/layout"
import RegisterPage from "./pages/RegisterPage"
import ReadPage from "./pages/ReadPage"
import ErrorPage from "./pages/ErrorPage"
import NotFoundPage from "./pages/NotFoundPage"
import notesIllustration from "./images/assets/308849.svg"
import EditNotePage from "./pages/EditNotePage"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

const quertyClient = new QueryClient()

const router = createBrowserRouter([

  {
    path: "/",
    element: (
      <>
        <header className="bg-orange-100 p-4 md:p-4 lg:p-6 flex items-center justify-between">

          <Link className="text-3xl font-bold px-5" to="/">Home Page</Link>
          <div className="flex gap:5px ml-auto">
            <Link className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
              to="/login">Login</Link>
            <Link className="py-2 px-4 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
              to="/register">Register</Link>

          </div>
        </header>
        <div className="w-full max-w-4xl mx-auto py-12 px-4 flex justify-center">
          <Link to="/notes">          <img
            src={notesIllustration}
            alt="Notes illustration"
            className="w-1/2 h-auto opacity-50"
          /></Link>

        </div>
      </>
    ), errorElement: <ErrorPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
    errorElement: <ErrorPage />,
  },
  {
    element: <Layout />,
    children: [
      {
        path: "/notes",
        element: <NotesPage />
      }
    ],
    errorElement: <ErrorPage />,
  },
  {
    path: "/notes/new",
    element: <CreateNotePage />,
    errorElement: <ErrorPage />,
  }, {
    path: "/register",
    element: <RegisterPage />,
    errorElement: <ErrorPage />,
  }, {
    path: "/notes/:id/edit",
    element: <EditNotePage />,
    errorElement: <ErrorPage />,
  }, {
    path: "/notes/:id",
    element: <ReadPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/error",
    element: <ErrorPage />
  },
  {
    path: "*",
    element: <NotFoundPage />
  },

])

export default function App() {
  return (
    <QueryClientProvider client={quertyClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}