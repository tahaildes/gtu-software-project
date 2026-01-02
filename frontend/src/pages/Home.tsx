// src/pages/CampusExchange.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Mail, X, Users } from "lucide-react";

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

  // Mobile sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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

  const [showContactModal, setShowContactModal] = useState(false);

  const teamMembers = [
    { name: "Taha Emirhan İldeş", email: "t.ildes2023@gtu.edu.tr" },
    { name: "Buse Koca", email: "b.koca2022@gtu.edu.tr" },
    { name: "Ahmet Faruk Kemal Keskinsoy", email: "a.keskinsoy2019@gtu.edu.tr" },
    { name: "Hamdi Enes Taşınma", email: "h.tasinma2023@gtu.edu.tr" },
    { name: "Emirhan Çalışkan", email: "ecaliskan2022@gtu.edu.tr" },
  ];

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
    } catch { }
  }, [selectedCategory]);

  useEffect(() => {
    try {
      if (selectedCategoryLabel == null)
        sessionStorage.removeItem(STORAGE_SELECTED_LABEL);
      else
        sessionStorage.setItem(STORAGE_SELECTED_LABEL, selectedCategoryLabel);
    } catch { }
  }, [selectedCategoryLabel]);

  useEffect(() => {
    try {
      if (selectedSubcategory == null)
        sessionStorage.removeItem(STORAGE_SELECTED_SUBCAT);
      else sessionStorage.setItem(STORAGE_SELECTED_SUBCAT, selectedSubcategory);
    } catch { }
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
    } catch { }
  }, [selectedSubcategoryLabel]);

  useEffect(() => {
    try {
      if (quickFilters == null) sessionStorage.removeItem(STORAGE_QUICK);
      else sessionStorage.setItem(STORAGE_QUICK, JSON.stringify(quickFilters));
    } catch { }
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
      } catch { }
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
    } catch { }
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch { }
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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#f9f9f9] dark:bg-[#101922] font-sans text-gray-800 dark:text-gray-200">
      {/* Fixed Header */}
      <Header
        showMenuButton={true}
        onMenuClick={() => setIsMobileSidebarOpen(true)}
      />

      {/* Scrollable Main Content */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full md:grid md:grid-cols-12 md:gap-8 p-4 overflow-hidden">
          {/* Desktop Sidebar - Hidden on mobile */}
          <div className="hidden md:block md:col-span-3 h-full overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <SidebarContainer
              selectedCategory={selectedCategory}
              selectedSubcategory={selectedSubcategory}
              selectedFilterLabel={selectedFilterLabel}
              onSelectCategory={handleSelectCategory}
              onSelectSubcategory={handleSelectSubcategory}
              onQuickFilter={handleQuickFilter}
            />
          </div>

          {/* Mobile Sidebar Overlay */}
          {isMobileSidebarOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 bg-black/50 z-40 md:hidden"
                onClick={() => setIsMobileSidebarOpen(false)}
              />

              {/* Sidebar */}
              <div className="fixed inset-0 z-50 md:hidden bg-white dark:bg-[#101922] overflow-y-auto">
                {/* Close button */}
                <div className="sticky top-0 bg-white dark:bg-[#101922] border-b border-[#e0e1c6] dark:border-gray-700 p-4 flex items-center justify-between z-10">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Categories & Filters</h2>
                  <button
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Sidebar Content */}
                <div className="p-4">
                  <SidebarContainer
                    selectedCategory={selectedCategory}
                    selectedSubcategory={selectedSubcategory}
                    selectedFilterLabel={selectedFilterLabel}
                    onSelectCategory={(catId, catLabel) => {
                      handleSelectCategory(catId, catLabel);
                      setIsMobileSidebarOpen(false);
                    }}
                    onSelectSubcategory={(subCatId, subCatLabel) => {
                      handleSelectSubcategory(subCatId, subCatLabel);
                      setIsMobileSidebarOpen(false);
                    }}
                    onQuickFilter={(filters: Record<string, any> | null, label?: string) => {
                      handleQuickFilter(filters, label);
                      setIsMobileSidebarOpen(false);
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Scrollable Content Area */}
          <div className="col-span-12 md:col-span-9 h-full overflow-y-auto space-y-6">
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

                  <div className="mt-6">
                    <button
                      onClick={() => navigate("/add-listing")}
                      className="bg-gradient-to-r from-[#558f9e] to-[#469088] hover:from-[#469088] hover:to-[#3a7f7a] text-white text-sm font-bold rounded-lg h-12 px-6 transition-all hover:scale-105 flex items-center gap-2 shadow-md hover:shadow-lg"
                    >
                      <Plus size={20} strokeWidth={2.5} />
                      <span>Add Listing</span>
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
        </div>
      </main>

      {/* Fixed Footer */}
      <footer className="border-t border-[#e0e1c6] dark:border-gray-700 py-2 md:py-3 px-2 md:px-10 bg-white dark:bg-gray-900">
        <div className="grid grid-cols-3 gap-2 md:gap-8 items-center">
          <div className="text-center">
            <p className="text-base md:text-2xl font-bold text-gray-900 dark:text-white">
              {stats.totalProducts.toLocaleString()}
            </p>
            <p className="text-[10px] md:text-sm text-gray-500 dark:text-gray-400">
              Active Listings
            </p>
          </div>
          <div className="text-center">
            <button
              onClick={() => setShowContactModal(true)}
              className="inline-flex items-center gap-1 md:gap-2 px-2 md:px-4 py-1.5 md:py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-gray-900 dark:hover:text-white transition-colors text-xs md:text-sm"
            >
              <Users size={14} className="md:w-4 md:h-4" />
              <span className="hidden sm:inline">Contact Us</span>
              <span className="sm:hidden">Contact</span>
            </button>
          </div>
          <div className="text-center">
            <p className="text-base md:text-2xl font-bold text-gray-900 dark:text-white">
              {stats.totalUsers.toLocaleString()}
            </p>
            <p className="text-[10px] md:text-sm text-gray-500 dark:text-gray-400">
              Total Users
            </p>
          </div>
        </div>
      </footer>

      {/* Contact Us Modal */}
      {showContactModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowContactModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md transform transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#558f9e] to-[#469088] p-6 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Users size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Contact Us</h3>
                  <p className="text-sm text-white/80">Our Development Team</p>
                </div>
              </div>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-white/80 hover:text-white transition-colors p-1"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
              {teamMembers.map((member, index) => (
                <div
                  key={index}
                  className="group bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800/50 rounded-xl p-4 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#558f9e] to-[#469088] flex items-center justify-center shadow-md">
                      <span className="text-white font-bold text-sm">
                        {member.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {member.name}
                      </p>
                      <a
                        href={`mailto:${member.email}`}
                        className="text-xs text-[#558f9e] hover:text-[#469088] dark:text-[#b2c89d] dark:hover:text-[#c4d8af] transition-colors flex items-center gap-1"
                      >
                        <Mail size={12} />
                        {member.email}
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 pb-6">
              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-4">
                PentaLink
              </p>
              <button
                onClick={() => setShowContactModal(false)}
                className="w-full py-3 px-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
