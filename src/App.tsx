import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import CreateNotePage from "./pages/CreateNotePage"
import Layout from "./pages/layout"
import RegisterPage from "./pages/RegisterPage"
import ReadPage from "./pages/ReadPage"
import ErrorPage from "./pages/ErrorPage"
import NotFoundPage from "./pages/NotFoundPage"
import EditNotePage from "./pages/EditNotePage"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import HomePage from "./pages/HomePage"
import ToastContainer from "./components/ToastContainer"

const quertyClient = new QueryClient()

const router = createBrowserRouter([

  {
    path: "/",
    element: <HomePage />,
    errorElement: <ErrorPage />,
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

      <RouterProvider router={router} />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
export function AppWithToasts() {
  return (
    <>
      <App />
      <ToastContainer />
    </>
  )
}