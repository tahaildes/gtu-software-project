// src/components/Sidebar.tsx
import React, { useMemo, useState, useEffect } from "react";
import {
  Tag,
  Heart,
  Gavel,
  Laptop,
  BookOpen,
  Armchair,
  Shirt,
  Gamepad2,
  ChevronDown,
  X,
  ChevronRight,
  PenTool,
  Dumbbell,
  Headphones,
  Camera,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { createPortal } from "react-dom";
import { fetchSubcategories } from "../api/categories";
import type { SubCategoryResponseDTO } from "../types/api";

export type CategoryDTO = {
  id: number;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  orderIndex?: number | null;
  isActive?: boolean | null;
};

type DonationItem = { img: string; title: string; loc: string };

type Props = {
  categories: CategoryDTO[];
  donationItems?: DonationItem[];
  showInactive?: boolean;
  selectedCategory?: string | number | null;
  selectedSubcategory?: string | number | null;
  selectedFilterLabel?: string | null;
  onSelectCategory?: (catId: string | null, catLabel?: string | null) => void;
  onSelectSubcategory?: (
    subCatId: string | null,
    subCatLabel?: string | null
  ) => void;
  onQuickFilter?: (filters: Record<string, any> | null, label?: string) => void;
};

const PRODUCT_CONDITIONS = [
  { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like New" },
  { value: "GOOD", label: "Good" },
  { value: "USED", label: "Used" },
  { value: "WORN", label: "Worn" },
];

function getIconComponentForCategory(name?: string) {
  if (!name) return Tag;
  const key = name.toLowerCase();

  // Main categories
  if (key.includes("kitap") || key.includes("book")) return BookOpen;
  if (
    key.includes("elektronik") ||
    key.includes("laptop") ||
    key.includes("electronics")
  )
    return Laptop;
  if (
    key.includes("home") ||
    key.includes("living") ||
    key.includes("mobilya") ||
    key.includes("koltuk") ||
    key.includes("döşeme") ||
    key.includes("furniture")
  )
    return Armchair;
  if (
    key.includes("stationery") ||
    key.includes("office") ||
    key.includes("kırtasiye")
  )
    return PenTool;
  if (
    key.includes("clothing") ||
    key.includes("accessories") ||
    key.includes("giyim") ||
    key.includes("elbise") ||
    key.includes("tişört")
  )
    return Shirt;
  if (
    key.includes("sports") ||
    key.includes("hobbies") ||
    key.includes("spor") ||
    key.includes("fitness")
  )
    return Dumbbell;
  if (
    key.includes("music") ||
    key.includes("audio") ||
    key.includes("müzik") ||
    key.includes("ses")
  )
    return Headphones;
  if (
    key.includes("gaming") ||
    key.includes("console") ||
    key.includes("oyun") ||
    key.includes("konsol")
  )
    return Gamepad2;
  if (
    key.includes("photography") ||
    key.includes("camera") ||
    key.includes("fotoğraf") ||
    key.includes("kamera")
  )
    return Camera;
  if (
    key.includes("cosmetics") ||
    key.includes("personal care") ||
    key.includes("kozmetik") ||
    key.includes("bakım")
  )
    return Sparkles;

  // Special filters
  if (key.includes("bağış") || key.includes("donate")) return Heart;
  if (key.includes("müzayede") || key.includes("auction")) return Gavel;

  return Tag;
}

// Modal untuk semua kategori
function CategoriesModal({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onSelectCategory,
  onQuickFilter,
}: {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryDTO[];
  selectedCategory: string | null;
  onSelectCategory: (catId: string | null, catLabel?: string | null) => void;
  onQuickFilter: (filters: Record<string, any> | null, label?: string) => void;
}) {
  if (!isOpen) return null;

  const handleSelect = (cat: CategoryDTO) => {
    const key = String(cat.id);
    const next =
      selectedCategory !== null && selectedCategory === key ? null : key;
    onSelectCategory(next, next ? cat.name ?? null : null);
    onQuickFilter(null);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 dark:bg-black/60"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full bg-white dark:bg-gray-900 rounded-t-2xl shadow-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            All Categories
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
          >
            <X size={20} className="text-gray-700 dark:text-gray-300" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {categories.map((cat) => {
              const Icon = getIconComponentForCategory(cat.name);
              const key = String(cat.id);
              const active = selectedCategory === key;

              return (
                <button
                  key={key}
                  onClick={() => handleSelect(cat)}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all ${active
                    ? "bg-[#558f9e]/25 ring-2 ring-[#558f9e]"
                    : "bg-gray-100 dark:bg-gray-800 hover:bg-[#e0e1c6]/60 dark:hover:bg-gray-700"
                    }`}
                  title={cat.description ?? cat.name}
                >
                  {cat.iconUrl ? (
                    <img
                      src={cat.iconUrl}
                      alt={cat.name}
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <Icon size={24} className="text-[#558f9e]" />
                  )}
                  <span className="mt-1 text-xs font-medium text-gray-700 dark:text-gray-300 text-center line-clamp-2">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Price Range Filter
function PriceFilter({
  minPrice,
  maxPrice,
  onMinChange,
  onMaxChange,
}: {
  minPrice: string;
  maxPrice: string;
  onMinChange: (v: string) => void;
  onMaxChange: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-gray-900 dark:text-white">
        Price Range (₺)
      </label>
      <div className="flex gap-2">
        <input
          type="number"
          placeholder="Min"
          value={minPrice}
          onChange={(e) => onMinChange(e.target.value)}
          className="w-1/2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#558f9e]"
        />
        <input
          type="number"
          placeholder="Max"
          value={maxPrice}
          onChange={(e) => onMaxChange(e.target.value)}
          className="w-1/2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#558f9e]"
        />
      </div>
    </div>
  );
}

// Condition Filter
function ConditionFilter({
  selectedConditions,
  onToggle,
}: {
  selectedConditions: Set<string>;
  onToggle: (condition: string) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-gray-900 dark:text-white">
        Product Condition
      </label>
      <div className="space-y-2">
        {PRODUCT_CONDITIONS.map((cond) => (
          <label
            key={cond.value}
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition"
          >
            <input
              type="checkbox"
              checked={selectedConditions.has(cond.value)}
              onChange={() => onToggle(cond.value)}
              className="w-4 h-4 rounded border-gray-300 text-[#558f9e] focus:ring-[#558f9e]"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {cond.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Sidebar({
  categories,
  showInactive = false,
  selectedCategory = null,
  selectedSubcategory = null,
  selectedFilterLabel = null,
  onSelectCategory,
  onSelectSubcategory,
  onQuickFilter,
}: Props) {
  const { user } = useAuth();
  const totalPoints = user?.donationPoints ?? 0;
  const reservedPoints = user?.reservedPoints ?? 0;
  const availablePoints = totalPoints - reservedPoints;

  const [showAllCategoriesModal, setShowAllCategoriesModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedConditions, setSelectedConditions] = useState<Set<string>>(
    new Set()
  );
  const [, setAppliedFilters] = useState<Record<string, any>>({});
  const [allSubcategories, setAllSubcategories] = useState<
    SubCategoryResponseDTO[]
  >([]);
  const [showSubcategories, setShowSubcategories] = useState(true);

  // Load all subcategories
  useEffect(() => {
    const loadSubcategories = async () => {
      try {
        const data = await fetchSubcategories();
        setAllSubcategories(data);
      } catch (error) {
        console.error("Failed to load subcategories:", error);
      }
    };
    loadSubcategories();
  }, []);

  const selCatStr = selectedCategory == null ? null : String(selectedCategory);
  const selSubCatStr =
    selectedSubcategory == null ? null : String(selectedSubcategory);
  const selFilterLabel = selectedFilterLabel ?? null;

  // Get subcategories for the selected category
  const subcategoriesForSelected = useMemo(
    () =>
      selCatStr
        ? allSubcategories.filter(
          (sub) =>
            String(sub.category?.id) === selCatStr &&
            (showInactive || sub.isActive)
        )
        : [],
    [selCatStr, allSubcategories, showInactive]
  );

  const visibleCategories = useMemo(
    () =>
      (categories ?? [])
        .filter((c) => (showInactive ? true : Boolean(c.isActive)))
        .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)),
    [categories, showInactive]
  );

  const displayedCategories = visibleCategories.slice(0, 6);
  const hasMoreCategories = visibleCategories.length > 6;

  const handleCategoryClick = (cat: CategoryDTO) => {
    const key = String(cat.id);
    const next = selCatStr !== null && selCatStr === key ? null : key;

    if (onSelectCategory) {
      onSelectCategory(next, next ? cat.name ?? null : null);
    }

    // Reset subcategory when category changes
    onSelectSubcategory?.(null, null);

    // Kategori seçilince advanced filters'ı sıfırla
    setMinPrice("");
    setMaxPrice("");
    setSelectedConditions(new Set());
    setAppliedFilters({});
    onQuickFilter?.(null);
  };

  const handleQuickFilter = (
    filters: Record<string, any> | null,
    label?: string
  ) => {
    // Quick filter seçildiğinde tüm diğer filtreleri sıfırla
    setAppliedFilters({});
    setMinPrice("");
    setMaxPrice("");
    setSelectedConditions(new Set());

    // Eğer kategori seçiliyse ve filter varsa, kategori ID'sini ekle
    if (selCatStr && filters) {
      filters["categoryId.eq"] = Number(selCatStr);
    }

    onQuickFilter?.(filters, label);
    // Kategori seçilmişse onu koru
    if (!selCatStr) {
      onSelectCategory?.(null, label);
    }
    onSelectSubcategory?.(null, null);
  };

  const applyAllFilters = () => {
    const filters: Record<string, any> = {};
    let hasFilters = false;
    const labels: string[] = [];

    // Price filtreleri ekle
    if (minPrice || maxPrice) {
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : 999999;
      if (min > 0) {
        filters["price.gte"] = min;
      }
      if (max < 999999) {
        filters["price.lte"] = max;
      }
      labels.push(`Price: ₺${minPrice || "0"} - ₺${maxPrice || "∞"}`);
      hasFilters = true;
    }

    // Condition filtreleri ekle
    if (selectedConditions.size > 0) {
      const conditions = Array.from(selectedConditions);
      if (conditions.length === 1) {
        filters["conditionStatus.eq"] = conditions[0];
      } else if (conditions.length > 1) {
        filters["conditionStatus.in"] = conditions;
      }
      labels.push(
        `Condition: ${conditions
          .map((c) => PRODUCT_CONDITIONS.find((p) => p.value === c)?.label)
          .join(", ")}`
      );
      hasFilters = true;
    }

    if (!hasFilters) {
      // Eğer filter yoksa hepsini temizle
      setAppliedFilters({});
      onQuickFilter?.(null, undefined);
      return;
    }

    setAppliedFilters(filters);
    const finalLabel = labels.join(" + ");

    // Label'ı onQuickFilter'a pass et
    onQuickFilter?.(filters, finalLabel);
  };

  const toggleCondition = (condition: string) => {
    const newSet = new Set(selectedConditions);
    // Single selection - seçiliyse kaldır, değilse diğerlerini sil ve bunu ekle
    if (newSet.has(condition)) {
      newSet.delete(condition);
    } else {
      newSet.clear();
      newSet.add(condition);
    }
    setSelectedConditions(newSet);
  };

  const QuickBtn: React.FC<{
    label: string;
    filters: Record<string, any> | null;
    icon: React.ReactNode;
  }> = ({ label, filters, icon }) => {
    const active = selFilterLabel === label;
    return (
      <button
        type="button"
        onClick={() => handleQuickFilter(filters, label)}
        className={`flex w-full items-center gap-3 px-4 py-3 rounded-lg transition-all ${active
          ? "bg-[#558f9e]/20 dark:bg-[#2c6b63]/20 text-[#1f5a52] dark:text-[#e6fbf7] font-semibold"
          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        aria-pressed={active}
      >
        {icon}
        <span className="text-sm">{label}</span>
      </button>
    );
  };

  return (
    <aside className="col-span-3 space-y-6">
      {/* Donation Points Card */}
      {user && (
        <div className="bg-gradient-to-br from-[#558f9e]/15 to-[#558f9e]/5 dark:from-[#558f9e]/25 dark:to-[#558f9e]/10 p-5 rounded-xl border border-[#558f9e]/20 dark:border-[#558f9e]/30">
          <h3 className="font-bold text-[#558f9e] dark:text-blue-300 text-sm uppercase tracking-wide">
            Available Points
          </h3>
          <p className="text-4xl font-black text-[#558f9e] dark:text-blue-300 mt-3">
            {availablePoints}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
            {reservedPoints > 0 && `${reservedPoints} points reserved • `}
            Thank you for contributing!
          </p>
        </div>
      )}


      {/* Categories Section */}
      <div>
        <div className="flex items-center justify-between px-4 pb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Popular Categories
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 px-4">
          {displayedCategories.length === 0 ? (
            <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400 px-2 py-4">
              No categories available.
            </div>
          ) : (
            displayedCategories.map((cat) => {
              const Icon = getIconComponentForCategory(cat.name);
              const key = String(cat.id);
              const active = selCatStr === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  title={cat.description ?? cat.name}
                  aria-pressed={active}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all transform ${active
                    ? "bg-gradient-to-b from-[#558f9e]/25 to-[#558f9e]/12 dark:from-[#2c6b63]/30 dark:to-[#2c6b63]/12 shadow-md scale-105 ring-2 ring-[#558f9e] dark:ring-[#2c9980]"
                    : "bg-gray-100 dark:bg-gray-800 hover:bg-[#e0e1c6]/50 dark:hover:bg-gray-700 hover:shadow-sm"
                    }`}
                >
                  {cat.iconUrl ? (
                    <img
                      src={cat.iconUrl}
                      alt={cat.name}
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <Icon
                      size={28}
                      className="text-[#558f9e] dark:text-[#2c9980]"
                    />
                  )}
                  <span
                    className={`mt-2 text-xs font-medium text-center line-clamp-2 ${active
                      ? "text-[#1f5a52] dark:text-[#e6fbf7]"
                      : "text-gray-700 dark:text-gray-300"
                      }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* More Categories Button */}
        {hasMoreCategories && (
          <div className="mt-3 px-4">
            <button
              onClick={() => setShowAllCategoriesModal(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg font-medium hover:bg-[#e0e1c6]/50 dark:hover:bg-gray-700 transition"
            >
              <span>More Categories</span>
              <ChevronDown size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Subcategories Section - Show when category is selected */}
      {selCatStr && subcategoriesForSelected.length > 0 && (
        <div className="space-y-3 border-t border-gray-200 dark:border-gray-700 pt-6 animate-in fade-in duration-300">
          {/* Header with toggle button */}
          <button
            onClick={() => setShowSubcategories(!showSubcategories)}
            className="w-full flex items-center justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-6 h-6 rounded-md bg-[#558f9e]/15 dark:bg-[#2c6b63]/20">
                <ChevronRight
                  size={16}
                  className={`text-[#558f9e] dark:text-[#2c9980] transition-transform duration-200 ${showSubcategories ? "rotate-90" : ""
                    }`}
                />
              </div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                {categories.find((c) => String(c.id) === selCatStr)?.name}
              </h3>
            </div>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
              {subcategoriesForSelected.length}
            </span>
          </button>

          {/* Subcategory items - Collapsible */}
          {showSubcategories && (
            <div className="px-4 space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
              {subcategoriesForSelected.map((sub, idx) => {
                const key = String(sub.id);
                const active = selSubCatStr === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const next = selSubCatStr === key ? null : key;
                      onSelectSubcategory?.(next, next ? sub.name : null);
                    }}
                    style={{
                      animationDelay: `${idx * 50}ms`,
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group animate-in fade-in slide-in-from-left-2 ${active
                      ? "bg-gradient-to-r from-[#558f9e]/25 via-[#558f9e]/15 to-transparent dark:from-[#2c6b63]/30 dark:via-[#2c6b63]/15 dark:to-transparent border-l-4 border-[#558f9e] dark:border-[#2c9980] text-[#1f5a52] dark:text-[#a8e6e1] font-semibold shadow-sm"
                      : "bg-gray-50 dark:bg-gray-800/30 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/60 border-l-4 border-transparent hover:border-[#558f9e]/40"
                      }`}
                    title={sub.description ?? sub.name}
                  >
                    <span className="text-sm font-medium">{sub.name}</span>
                    {active ? (
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#558f9e] dark:bg-[#2c9980] shadow-sm" />
                      </div>
                    ) : (
                      <div className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600 group-hover:bg-[#558f9e]/50 transition-colors" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Separator */}
      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* Quick Filters */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white px-4 pb-4">
          Listings
        </h2>
        <div className="space-y-2 px-4">
          <QuickBtn
            label="For Sale"
            filters={{
              "status.eq": "ACTIVE",
              "isFree.bool": false,
              "isNegotiable.bool": false,
            }}
            icon={<Tag size={18} />}
          />
          <QuickBtn
            label="Donation"
            filters={{ "status.eq": "ACTIVE", "isFree.bool": true }}
            icon={<Heart size={18} />}
          />
          <QuickBtn
            label="Auction"
            filters={{ "status.eq": "ACTIVE", "isNegotiable.bool": true }}
            icon={<Gavel size={18} />}
          />
        </div>
      </div>

      {/* Advanced Filters */}
      <div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-full flex items-center justify-between px-4 py-3 font-bold text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
        >
          <span>Advanced Filters</span>
          <ChevronDown
            size={18}
            className={`transition-transform ${showFilters ? "rotate-180" : ""
              }`}
          />
        </button>

        {showFilters && (
          <div className="mt-3 px-4 space-y-4 pb-4 border-t border-gray-200 dark:border-gray-700 pt-4">
            <PriceFilter
              minPrice={minPrice}
              maxPrice={maxPrice}
              onMinChange={setMinPrice}
              onMaxChange={setMaxPrice}
            />

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4" />

            <ConditionFilter
              selectedConditions={selectedConditions}
              onToggle={toggleCondition}
            />

            <div className="flex gap-2">
              <button
                onClick={applyAllFilters}
                className="flex-1 px-3 py-2 bg-[#558f9e] text-white text-sm font-medium rounded-lg hover:bg-[#558f9e]/90 transition"
              >
                Apply Filters
              </button>
              <button
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setSelectedConditions(new Set());
                  setAppliedFilters({});
                  onQuickFilter?.(null);
                  onSelectSubcategory?.(null, null);
                  // Kategori seçiliyse onu koru, yoksa category bilgisini de sıfırla
                  if (!selCatStr) {
                    onSelectCategory?.(null, null);
                  }
                }}
                className="flex-1 px-3 py-2 bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-medium rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600 transition"
              >
                Clear All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Categories Modal */}
      <CategoriesModal
        isOpen={showAllCategoriesModal}
        onClose={() => setShowAllCategoriesModal(false)}
        categories={visibleCategories}
        selectedCategory={selCatStr}
        onSelectCategory={onSelectCategory ?? (() => { })}
        onQuickFilter={onQuickFilter ?? (() => { })}
      />
    </aside>
  );
}
