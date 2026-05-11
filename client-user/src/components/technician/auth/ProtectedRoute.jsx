import { Navigate } from "react-router-dom";

import { getStoredAuth } from "../../../services/technician/authService";

function ProtectedRoute({ children }) {
  const auth = getStoredAuth();

  if (!auth?.token || auth.user.role !== "technician") {
    window.location.href = import.meta.env.VITE_USER_LOGIN_URL ?? "http://localhost:5173/login";
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
