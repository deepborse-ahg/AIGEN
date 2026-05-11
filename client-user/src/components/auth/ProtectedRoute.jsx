import { Navigate, useLocation } from "react-router-dom";

import { getStoredAuth } from "../../services/authService";

function ProtectedRoute({ children, role = "user" }) {
  const location = useLocation();
  const auth = getStoredAuth();

  if (!auth?.token || auth.user.role !== role) {
    return <Navigate to="/login" replace state={{ redirectTo: location.pathname }} />;
  }

  return children;
}

export default ProtectedRoute;
