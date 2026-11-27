import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import ErrorPage from "../pages/ErrorPage";
import RenderUi from "../components/RenderUi";
import AdminLogin from "../pages/AdminLogin";
import AdminPanel from "../pages/AdminPanel";
import { adminSections } from "../pages/AdminPanel/sections";
import AdminTableProtectedRoute from "../utils/AdminTableProtectedRoute";
import { NAVIGATION_LINKS } from "../config";

const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <ErrorPage />,
    children: [
      {
        element: <RenderUi />,
        children: NAVIGATION_LINKS.map(({ path }) =>
          path === "/" ? { index: true, element: null } : { path, element: null }
        ),
      },
      {
        path: "/admin-auth",
        element: <AdminLogin />,
      },
      { path: "/admin", element: <Navigate replace to="/admin/projects" /> },
      { path: "/secret-admin-panel", element: <Navigate replace to="/admin/contacts" /> },
      ...Object.keys(adminSections).map(resource => ({
        path: "/admin/" + resource,
        element: <AdminTableProtectedRoute><AdminPanel key={resource} resource={resource} /></AdminTableProtectedRoute>,
      })),
      {
        path: "/error",
        element: <ErrorPage />,
      },
    ],
  },
]);

const AppRoutes = () => <RouterProvider router={router} />;

export default AppRoutes;
