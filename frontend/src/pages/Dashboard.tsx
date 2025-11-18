// src/pages/Dashboard.tsx
import React, { type JSX } from "react";
import { useAuth } from "../hooks/useAuth"; // ✅ doğru

export default function Dashboard(): JSX.Element {
  const { user, logout } = useAuth();
  return (
    <div className="p-6">
      <h1 className="text-2xl">Dashboard</h1>
      <p>Hoşgeldin, {user?.name ?? user?.email ?? "Kullanıcı"}</p>
      <button onClick={logout} className="mt-4 p-2 bg-gray-200 rounded">
        Çıkış Yap
      </button>
    </div>
  );
}
