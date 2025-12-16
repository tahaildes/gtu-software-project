// src/components/SidebarContainer.tsx
import { useEffect, useState } from "react";
import Sidebar, { type CategoryDTO } from "./Sidebar";
import { fetchCategories } from "../api/categories";
import { useAuth } from "../hooks/useAuth";

type Props = {
  selectedCategory?: string | null;
  selectedSubcategory?: string | null;
  // onSelectCategory now accepts (id|null, label?)
  onSelectCategory?: (catId: string | null, catLabel?: string | null) => void;
  onSelectSubcategory?: (
    subCatId: string | null,
    subCatLabel?: string | null
  ) => void;
  // allow null to clear quick filters
  onQuickFilter?: (filters: Record<string, any> | null) => void;
  showInactive?: boolean;
  // optional filter label to show active quick-filter
  selectedFilterLabel?: string | null;
};

export default function SidebarContainer({
  selectedCategory = null,
  selectedSubcategory = null,
  onSelectCategory,
  onSelectSubcategory,
  onQuickFilter,
  showInactive = false,
  selectedFilterLabel = null,
}: Props) {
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
        setCategories(data ?? []);
        setError(null);
      })
      .catch((err) => {
        console.error("fetchCategories error:", err);
        if (!mounted) return;
        setError("Error loading categories");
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

  return (
    <Sidebar
      categories={categories}
      donationItems={[]}
      showInactive={showInactive}
      selectedCategory={selectedCategory}
      selectedSubcategory={selectedSubcategory}
      selectedFilterLabel={selectedFilterLabel}
      onSelectCategory={onSelectCategory}
      onSelectSubcategory={onSelectSubcategory}
      onQuickFilter={onQuickFilter}
    />
  );
}
