// src/components/ProtectedRoute.tsx
import React, { type JSX } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const auth = useAuth();
  if (auth.loading) return <div className="p-4">Loading...</div>;
  if (!auth.token) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;
