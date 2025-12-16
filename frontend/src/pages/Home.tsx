// src/pages/CampusExchange.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import SidebarContainer from "../components/SidebarContainer";
import DonationsScroller from "../components/DonationScroller";
import ProductsCatalog from "../components/ProductsCatalog";
import ProductsCatalogBig from "../components/ProductsCatalogBig";
import api from "../api/axios";
import { useSearch } from "../context/SearchContext";

const STORAGE_SELECTED = "campusex_selectedCategory_v1";
const STORAGE_QUICK = "campusex_quickFilters_v1";
const STORAGE_SELECTED_LABEL = "campusex_selectedCategoryLabel_v1";
const STORAGE_SELECTED_SUBCAT = "campusex_selectedSubcategory_v1";
const STORAGE_SELECTED_SUBCAT_LABEL = "campusex_selectedSubcategoryLabel_v1";

export default function CampusExchange() {
  const navigate = useNavigate();
  const { query, category, isSearching, clearSearch } = useSearch();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    () => {
      try {
        const v = sessionStorage.getItem(STORAGE_SELECTED);
        return v ?? null;
      } catch {
        return null;
      }
    }
  );

  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState<
    string | null
  >(() => {
    try {
      const v = sessionStorage.getItem(STORAGE_SELECTED_LABEL);
      return v ?? null;
    } catch {
      return null;
    }
  });

  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    () => {
      try {
        const v = sessionStorage.getItem(STORAGE_SELECTED_SUBCAT);
        return v ?? null;
      } catch {
        return null;
      }
    }
  );

  const [selectedSubcategoryLabel, setSelectedSubcategoryLabel] = useState<
    string | null
  >(() => {
    try {
      const v = sessionStorage.getItem(STORAGE_SELECTED_SUBCAT_LABEL);
      return v ?? null;
    } catch {
      return null;
    }
  });

  const [quickFilters, setQuickFilters] = useState<Record<string, any> | null>(
    () => {
      try {
        const v = sessionStorage.getItem(STORAGE_QUICK);
        return v ? JSON.parse(v) : null;
      } catch {
        return null;
      }
    }
  );

  const [selectedFilterLabel, setSelectedFilterLabel] = useState<string | null>(
    null
  );

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
  });

  // Fetch statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch total active products
        const productsRes = await api.post("/products/search", {
          pageNo: 0,
          pageSize: 1,
          "status.eq": "ACTIVE",
        });
        const totalProducts = productsRes?.data?.totalElements ?? 0;

        // Fetch total users
        const usersRes = await api.get("/users/count");
        const totalUsers = usersRes?.data?.count ?? 0;

        setStats({ totalProducts, totalUsers });
      } catch (e) {
        console.error("Failed to fetch stats:", e);
      }
    };
    fetchStats();
  }, []);

  // Persist to sessionStorage
  useEffect(() => {
    try {
      if (selectedCategory == null) sessionStorage.removeItem(STORAGE_SELECTED);
      else sessionStorage.setItem(STORAGE_SELECTED, selectedCategory);
    } catch {}
  }, [selectedCategory]);

  useEffect(() => {
    try {
      if (selectedCategoryLabel == null)
        sessionStorage.removeItem(STORAGE_SELECTED_LABEL);
      else
        sessionStorage.setItem(STORAGE_SELECTED_LABEL, selectedCategoryLabel);
    } catch {}
  }, [selectedCategoryLabel]);

  useEffect(() => {
    try {
      if (selectedSubcategory == null)
        sessionStorage.removeItem(STORAGE_SELECTED_SUBCAT);
      else sessionStorage.setItem(STORAGE_SELECTED_SUBCAT, selectedSubcategory);
    } catch {}
  }, [selectedSubcategory]);

  useEffect(() => {
    try {
      if (selectedSubcategoryLabel == null)
        sessionStorage.removeItem(STORAGE_SELECTED_SUBCAT_LABEL);
      else
        sessionStorage.setItem(
          STORAGE_SELECTED_SUBCAT_LABEL,
          selectedSubcategoryLabel
        );
    } catch {}
  }, [selectedSubcategoryLabel]);

  useEffect(() => {
    try {
      if (quickFilters == null) sessionStorage.removeItem(STORAGE_QUICK);
      else sessionStorage.setItem(STORAGE_QUICK, JSON.stringify(quickFilters));
    } catch {}
  }, [quickFilters]);

  const handleSelectCategory = useCallback(
    (catId: string | null, catLabel?: string | null) => {
      setSelectedCategory(catId ?? null);
      setSelectedCategoryLabel(catLabel ?? null);
      // Reset subcategory when category changes
      setSelectedSubcategory(null);
      setSelectedSubcategoryLabel(null);
      if (catId != null) setQuickFilters(null);
      clearSearch();
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {}
    },
    [clearSearch]
  );

  const handleSelectSubcategory = useCallback(
    (subCatId: string | null, subCatLabel?: string | null) => {
      setSelectedSubcategory(subCatId ?? null);
      setSelectedSubcategoryLabel(subCatLabel ?? null);
      clearSearch();
    },
    [clearSearch]
  );

  const handleQuickFilter = useCallback(
    (filters: Record<string, any> | null, label?: string) => {
      setQuickFilters(filters);
      setSelectedFilterLabel(label ?? null);
      // Eğer filter varsa ama categoryId.eq içermiyorsa, kategoriyi sıfırla
      // Eğer categoryId.eq varsa (Sidebar'dan kategori + listing type seçimi), kategoriyi koru
      if (filters != null && !filters["categoryId.eq"]) {
        setSelectedCategory(null);
        setSelectedCategoryLabel(null);
      }
      clearSearch();
    },
    [clearSearch]
  );

  // ✅ bigCatalogFilters artık doğru: sadece gerekli filtreleri ekliyoruz
  const bigCatalogFilters = useMemo(() => {
    const base: Record<string, any> = { "status.eq": "ACTIVE" };

    // Search varsa search parametrelerini ekle
    if (isSearching && query) {
      base["search"] = query;
      if (category) {
        base["categoryId.eq"] = category.id;
      }
    } else {
      // Category seçiliyse ekle
      if (selectedCategory) base["categoryId.eq"] = Number(selectedCategory);
      // Subcategory seçiliyse ekle
      if (selectedSubcategory)
        base["subcategoryId.eq"] = Number(selectedSubcategory);
      // Quick filters varsa ekle
      if (quickFilters) Object.assign(base, quickFilters);
    }

    return base;
  }, [
    isSearching,
    query,
    category,
    selectedCategory,
    selectedSubcategory,
    quickFilters,
  ]);

  const closeBigCatalog = useCallback(() => {
    setSelectedCategory(null);
    setSelectedCategoryLabel(null);
    setSelectedSubcategory(null);
    setSelectedSubcategoryLabel(null);
    setQuickFilters(null);
    setSelectedFilterLabel(null);
    clearSearch();
    try {
      sessionStorage.removeItem(STORAGE_SELECTED);
      sessionStorage.removeItem(STORAGE_SELECTED_LABEL);
      sessionStorage.removeItem(STORAGE_SELECTED_SUBCAT);
      sessionStorage.removeItem(STORAGE_SELECTED_SUBCAT_LABEL);
      sessionStorage.removeItem(STORAGE_QUICK);
    } catch {}
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {}
  }, [clearSearch]);

  const showBigCatalog =
    Boolean(selectedCategory) ||
    Boolean(quickFilters) ||
    (isSearching && Boolean(query));

  const breadcrumbLabel =
    isSearching && query
      ? `Search: "${query}"`
      : selectedSubcategoryLabel
      ? `${selectedCategoryLabel} > ${selectedSubcategoryLabel}`
      : selectedCategoryLabel
      ? selectedCategoryLabel
      : selectedCategory
      ? `Category ${selectedCategory}`
      : quickFilters
      ? "Filtered results"
      : null;

  const onBreadcrumbHome = useCallback(() => {
    closeBigCatalog();
    navigate("/");
  }, [closeBigCatalog, navigate]);

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-[#f9f9f9] dark:bg-[#101922] font-sans text-gray-800 dark:text-gray-200">
      <div className="flex h-full grow flex-col">
        <Header />

        <main className="grid grid-cols-12 gap-8 p-8">
          <SidebarContainer
            selectedCategory={selectedCategory}
            selectedSubcategory={selectedSubcategory}
            selectedFilterLabel={selectedFilterLabel}
            onSelectCategory={handleSelectCategory}
            onSelectSubcategory={handleSelectSubcategory}
            onQuickFilter={handleQuickFilter}
          />

          <div className="col-span-9 space-y-6">
            {!showBigCatalog ? (
              <>
                <div
                  className="relative flex min-h-[300px] flex-col items-start justify-end rounded-xl bg-cover bg-center p-8"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.5)), url("https://lh3.googleusercontent.com/aida-public/AB6AXuAln1YmPA9PPauu5g-9CYoFoE-vKuiyspovPNp5Iv4BkzBQcaSvlqfSpxlsPMr2yVvdhT-8nByOrljBuNAqBK3-Z3qQ37tQupzbMvHKo1gMvaumQMYJbOvAbmnygYr_NW1mtFKuE3gDWLcnLYbVCzl1YMpH-RsYGqu7kLL0MFlhfY2rA04PxOL8Z-TSAbYtDXsWIFrHZmvK8F9ftrzPqlSp9GcWmKgHwiLgPVVJ4i1p9cuODykCa7NDKsw703geO4Emro9ACe02LNiA")',
                  }}
                >
                  <div className="space-y-2 text-white">
                    <h1 className="text-3xl font-black">
                      New Semester Campaign
                    </h1>
                    <p className="text-base font-normal max-w-md">
                      Sell your old books, make space for new ones!
                    </p>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => navigate("/add-listing")}
                      className="bg-[#558f9e] text-white text-sm font-bold rounded-lg h-12 px-6 transition-colors hover:bg-[#558f9e]/90"
                    >
                      Post Ad
                    </button>
                    <button
                      onClick={() => navigate("/add-listing?type=donation")}
                      className="bg-[#469088] text-white text-sm font-bold rounded-lg h-12 px-6 transition-colors hover:bg-[#469088]/90"
                    >
                      Donate
                    </button>
                    <button
                      onClick={() => navigate("/auctions")}
                      className="bg-[#f9f9f9] dark:bg-[#101922] text-gray-900 dark:text-white text-sm font-bold rounded-lg h-12 px-6 transition-colors hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
                    >
                      Browse Auctions
                    </button>
                  </div>
                </div>

                <div className="bg-[#b2c89d]/20 dark:bg-green-900/20 p-6 rounded-xl">
                  <DonationsScroller
                    title="Solidarity Corner"
                    pageSize={5}
                    initialFilters={{ "status.eq": "ACTIVE" }}
                    className="w-full"
                  />
                </div>

                <div className="bg-white dark:bg-transparent p-4 rounded-xl">
                  <ProductsCatalog
                    pageSize={6}
                    initialFilters={{ "status.eq": "ACTIVE" }}
                    initialSort="createdAt,desc"
                    onItemClick={(p) =>
                      navigate(`/product/${p.id}`, { state: { product: p } })
                    }
                  />
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-transparent p-4 rounded-xl">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 text-sm">
                    <button
                      onClick={onBreadcrumbHome}
                      className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:underline"
                      type="button"
                    >
                      Home
                    </button>

                    <svg
                      className="w-4 h-4 text-gray-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {breadcrumbLabel ?? "Catalog"}
                      </span>
                    </div>
                  </div>
                </div>

                <ProductsCatalogBig
                  pageSize={6}
                  initialFilters={bigCatalogFilters}
                  initialSort="createdAt,desc"
                  onItemClick={(p) =>
                    navigate(`/product/${p.id}`, { state: { product: p } })
                  }
                  onClose={closeBigCatalog}
                />
              </div>
            )}
          </div>
        </main>

        <footer className="border-t border-[#e0e1c6] dark:border-gray-700 mt-auto py-6 px-10 bg-white dark:bg-gray-900">
          <div className="grid grid-cols-2 gap-8 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalProducts.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Active Listings
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalUsers.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Registered Users
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
