import { createBrowserRouter, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import ActiveJobsPage from "../pages/ActiveJobsPage";
import DashboardPage from "../pages/DashboardPage";
import EarningsPage from "../pages/EarningsPage";
import ProfilePage from "../pages/ProfilePage";
import RequestsPage from "../pages/RequestsPage";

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
    path: "/requests",
    element: (
      <ProtectedRoute>
        <RequestsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/jobs",
    element: (
      <ProtectedRoute>
        <ActiveJobsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/earnings",
    element: (
      <ProtectedRoute>
        <EarningsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    )
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />
  }
]);
