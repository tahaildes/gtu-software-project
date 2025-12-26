// src/routes/AdminRoute.tsx
import React, { type JSX } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/**
 * AdminRoute: Only allows ADMIN users to access the route.
 * Redirects to login if not authenticated, redirects to home if not admin.
 */
const AdminRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
    const auth = useAuth();

    if (auth.loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f9f9f9]">
                <div className="flex items-center gap-3">
                    <div className="animate-spin h-6 w-6 border-2 border-[#558f9e] border-t-transparent rounded-full"></div>
                    <span className="text-[#6b7280]">Loading...</span>
                </div>
            </div>
        );
    }

    // Not logged in -> redirect to login
    if (!auth.token) {
        return <Navigate to="/login" replace />;
    }

    // Logged in but not admin -> redirect to home
    if (auth.user?.role !== "ADMIN") {
        return <Navigate to="/" replace />;
    }

    // Admin user -> allow access
    return children;
};

export default AdminRoute;
