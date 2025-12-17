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
import ProfilePage from "./pages/ProfilePage";
import ProfileView from "./pages/ProfileView";
import ProductDetailPage from "./pages/ProductDetailPage.tsx";
import ProtectedRoute from "./routes/ProtectedRoute";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/product/:productId" element={<ProductDetailPage />} />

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

          {/* Edit listing */}
          <Route
            path="/add-listing/:productId"
            element={
              <ProtectedRoute>
                <AddListingPage />
              </ProtectedRoute>
            }
          />

          {/* PROFILE PAGE */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Public profile view for other users */}
          <Route path="/user/:userId" element={<ProfileView />} />

          {/* fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
