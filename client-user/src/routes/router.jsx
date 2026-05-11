import { createBrowserRouter, Navigate } from "react-router-dom";

import AIInputPage from "../pages/AIInputPage";
import AISuggestionsPage from "../pages/AISuggestionsPage";
import BookingPage from "../pages/BookingPage";
import ChatPage from "../pages/ChatPage";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import UserRegisterPage from "../pages/UserRegisterPage";
import TechnicianProfilePage from "../pages/TechnicianProfilePage";
import TechnicianRegisterPage from "../pages/TechnicianRegisterPage";
import TrackingPage from "../pages/TrackingPage";
import ProtectedRoute from "../components/auth/ProtectedRoute";

// Admin Pages
import AdminDashboardPage from "../pages/admin/DashboardPage";
import AdminUsersPage from "../pages/admin/UsersPage";
import AdminTechniciansPage from "../pages/admin/TechniciansPage";
import AdminBookingsPage from "../pages/admin/BookingsPage";

// Technician Pages
import TechDashboardPage from "../pages/technician/DashboardPage";
import TechRequestsPage from "../pages/technician/RequestsPage";
import TechJobsPage from "../pages/technician/ActiveJobsPage";
import TechEarningsPage from "../pages/technician/EarningsPage";
import TechProfilePage from "../pages/technician/ProfilePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />
  },
  {
    path: "/ai",
    element: <AIInputPage />
  },
  {
    path: "/ai/results",
    element: <AISuggestionsPage />
  },
  {
    path: "/technician/:id",
    element: <TechnicianProfilePage />
  },
  {
    path: "/booking/:id",
    element: (
      <ProtectedRoute role="user">
        <BookingPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/tracking/:id",
    element: (
      <ProtectedRoute role="user">
        <TrackingPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/chat/:id",
    element: (
      <ProtectedRoute role="user">
        <ChatPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/register",
    element: <UserRegisterPage />
  },
  {
    path: "/technician/register",
    element: <TechnicianRegisterPage />
  },

  // Admin Routes
  {
    path: "/admin/dashboard",
    element: (
      <ProtectedRoute role="admin">
        <AdminDashboardPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/admin/users",
    element: (
      <ProtectedRoute role="admin">
        <AdminUsersPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/admin/technicians",
    element: (
      <ProtectedRoute role="admin">
        <AdminTechniciansPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/admin/bookings",
    element: (
      <ProtectedRoute role="admin">
        <AdminBookingsPage />
      </ProtectedRoute>
    )
  },

  // Technician Routes
  {
    path: "/technician/dashboard",
    element: (
      <ProtectedRoute role="technician">
        <TechDashboardPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/technician/requests",
    element: (
      <ProtectedRoute role="technician">
        <TechRequestsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/technician/jobs",
    element: (
      <ProtectedRoute role="technician">
        <TechJobsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/technician/earnings",
    element: (
      <ProtectedRoute role="technician">
        <TechEarningsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/technician/profile",
    element: (
      <ProtectedRoute role="technician">
        <TechProfilePage />
      </ProtectedRoute>
    )
  },

  {
    path: "*",
    element: <Navigate to="/" replace />
  }
]);
