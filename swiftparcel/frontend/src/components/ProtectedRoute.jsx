import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, role } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
};

ProtectedRoute.defaultProps = {
  allowedRoles: ["customer", "agent", "admin"],
};

export default ProtectedRoute;