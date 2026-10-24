import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import { AuthProvider } from "./hooks/useAuthContext"

import CreateNotePage from "./pages/CreateNotePage"
import Layout from "./pages/layout"
import RegisterPage from "./pages/RegisterPage"
import NoteViewPage from "./pages/ReadPage"


const router = createBrowserRouter([
  //сделать страницу 404 и сделать мтраницу просмотра заметки

  {
    path: "/",
    element: (
      <header className="bg-orange-100 p-4 md:p-4 lg:p-6 flex items-center justify-between">
        <div>
          <Link className="text-3xl font-bold px-5" to="/">Home Page</Link>
          <Link className="w-full py-2 px-2 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
            to="/login">Login</Link>
          <Link className="w-full py-2 px-2 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors text-center"
            to="/register">Register</Link>
        </div>
      </header>
    ),
  },
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    element: <Layout />,
    children: [
      {
        path: "/notes",
        element: <NotesPage />
      }
    ]
  },
  {
    path: "/notes/new",
    element: <CreateNotePage

    />
  },
  {
    path: "/notes/:id/edit",
    element: <CreateNotePage />
  }, {
    path: "/register",
    element: <RegisterPage />
  }, {
    path: "/notes/:id",
    element: <NoteViewPage />
  },

])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}