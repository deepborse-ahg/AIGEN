import { createBrowserRouter, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import BookingsPage from "../pages/BookingsPage";
import DashboardPage from "../pages/DashboardPage";
import TechniciansPage from "../pages/TechniciansPage";
import UsersPage from "../pages/UsersPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/users",
    element: (
      <ProtectedRoute>
        <UsersPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/technicians",
    element: (
      <ProtectedRoute>
        <TechniciansPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/bookings",
    element: (
      <ProtectedRoute>
        <BookingsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />
  }
]);
