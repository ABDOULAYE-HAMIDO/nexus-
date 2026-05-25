import { createBrowserRouter, RouterProvider as Router } from 'react-router-dom'
import { routes } from './routes'

const router = createBrowserRouter(routes)

export function RouterProvider() {
  return <Router router={router} />
}
