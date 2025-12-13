// src/App.tsx
import React from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";

import Home from "./pages/Home";
import AddListingPage from "./pages/AddListingPage";
import CampusLinkLogin from "./pages/Login";
import Register from "./pages/Register";
import ProfilePage from "./pages/ProfilePage"
import ProtectedRoute from "./routes/ProtectedRoute";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          {/* 
          <Route path="/market" element={<Market />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/auctions" element={<Auctions />} /> */}

          <Route path="/login" element={<CampusLinkLogin />} />
          <Route path="/register" element={<Register />} />

          {/* Post ad / Add listing should be protected (require login) */}
          <Route
            path="/add-listing"
            element={
              <ProtectedRoute>
                <AddListingPage />
              </ProtectedRoute>
            }
          />

            { /* PROFILE PAGE */}
            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <ProfilePage />
                    </ProtectedRoute>
                }
            />

          {/* fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
