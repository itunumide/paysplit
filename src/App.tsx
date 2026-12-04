import { BrowserRouter, RouterProvider } from "react-router-dom"
import { router } from "@/routes/index"

export default function App() {
  return (
    <BrowserRouter>
      <RouterProvider router={router} />
    </BrowserRouter>
  )
}
