import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import { AuthProvider } from "./hooks/useAuthContext"

import CreateNotePage from "./pages/CreateNotePage"
import Layout from "./pages/layout"


//сделать,чтобы выводило теги одного пользоваткля,а то показывает все возможные 

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <div>
        <div>Home Page</div>
        <Link to="/login">Login</Link>
      </div>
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
  }

])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}