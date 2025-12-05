// src/main.tsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css"; // tailwind veya normal css varsa buraya
import { SearchProvider } from "./context/SearchContext";
import { AuthProvider } from "./auth/AuthProvider";
const container = document.getElementById("root")!;
createRoot(container).render(
  <React.StrictMode>
    <AuthProvider>
      <SearchProvider>
        <App />
      </SearchProvider>
    </AuthProvider>
  </React.StrictMode>
);
