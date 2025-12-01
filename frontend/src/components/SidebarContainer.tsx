// src/components/SidebarContainer.tsx
import React, { useEffect, useState } from "react";
import Sidebar, { type CategoryDTO } from "./Sidebar";
import { fetchCategories } from "../api/categories";
import { useAuth } from "../hooks/useAuth";

export default function SidebarContainer() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchCategories()
      .then((data) => {
        if (!mounted) return;
        setCategories(data);
        setError(null);
      })
      .catch((err) => {
        console.error("fetchCategories error:", err);
        if (!mounted) return;
        setError("Kategoriler yüklenirken hata oldu.");
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [token]);

  if (loading) {
    return (
      // basit skeleton / placeholder
      <aside className="col-span-3 space-y-6">
        <div className="bg-gray-200 animate-pulse h-40 rounded-xl" />
        <div className="bg-gray-200 animate-pulse h-60 rounded-xl" />
      </aside>
    );
  }

  if (error) {
    return (
      <aside className="col-span-3 space-y-6">
        <div className="p-4 bg-red-50 text-red-700 rounded">{error}</div>
      </aside>
    );
  }

  return <Sidebar categories={categories} />;
}
