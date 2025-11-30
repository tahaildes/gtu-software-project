// src/App.tsx
import React from "react";
import {BrowserRouter as Router, Navigate, Route, Routes,} from "react-router-dom";
import {AuthProvider} from "./auth/AuthProvider";
import Home from "./pages/Home";
import CampusLinkLogin from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./routes/ProtectedRoute";
import Register from "./pages/Register";

const App: React.FC = () => {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Home/>}/>
                    <Route path="/login" element={<CampusLinkLogin/>}/>
                    <Route path="/register" element={<Register/>}/>
                    {/* Dashboard örneği: guest görebilir ama ProtectedRoute kullanalım - redirect login'a gider */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard/>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace/>}/>
                </Routes>
            </Router>
        </AuthProvider>
    );
};

export default App;
