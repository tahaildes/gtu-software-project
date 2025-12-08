// src/components/Sidebar.tsx
import React, { useMemo } from "react";
import {
  Tag,
  Heart,
  Gavel,
  Laptop,
  BookOpen,
  Armchair,
  Shirt,
  Gamepad2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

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
  // optional selected quick-filter label (e.g. "Satılık", "Bağış", "Müzayede")
  selectedFilterLabel?: string | null;
  // onSelectCategory: pass id (or null) and optional label
  onSelectCategory?: (catId: string | null, catLabel?: string | null) => void;
  // onQuickFilter may be null to clear
  onQuickFilter?: (filters: Record<string, any> | null) => void;
};

function getIconComponentForCategory(name?: string) {
  if (!name) return Tag;
  const key = name.toLowerCase();
  if (key.includes("elektronik") || key.includes("laptop")) return Laptop;
  if (key.includes("kitap")) return BookOpen;
  if (
    key.includes("mobilya") ||
    key.includes("koltuk") ||
    key.includes("döşeme")
  )
    return Armchair;
  if (key.includes("giyim") || key.includes("elbise") || key.includes("tişört"))
    return Shirt;
  if (key.includes("oyun") || key.includes("konsol")) return Gamepad2;
  if (key.includes("bağış") || key.includes("donate")) return Heart;
  if (key.includes("müzayede") || key.includes("auction")) return Gavel;
  return Tag;
}

export default function Sidebar({
  categories,
  donationItems = [],
  showInactive = false,
  selectedCategory = null,
  selectedFilterLabel = null,
  onSelectCategory,
  onQuickFilter,
}: Props) {
  const { user } = useAuth();
  const points = user?.donationPoints ?? 0;

  const selCatStr = selectedCategory == null ? null : String(selectedCategory);
  const selFilterLabel = selectedFilterLabel ?? null;

  const visibleCategories = useMemo(
    () =>
      (categories ?? [])
        .filter((c) => (showInactive ? true : Boolean(c.isActive)))
        .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
        .slice(0, 6),
    [categories, showInactive]
  );

  const handleCategoryClick = (cat?: CategoryDTO) => {
    const key = cat ? String(cat.id) : null;
    const next = selCatStr !== null && selCatStr === key ? null : key;
    // send id + label to parent (parent can show breadcrumb/title)
    onSelectCategory?.(next, next ? cat?.name ?? null : null);

    // clear quick filter in parent
    onQuickFilter?.(null);
  };

  /**
   * IMPORTANT FIX:
   * call onQuickFilter first, then onSelectCategory(null, label).
   * That avoids CampusExchange.handleQuickFilter clearing the label after we set it.
   */
  const handleQuickFilter = (
    filters: Record<string, any> | null,
    label?: string | null
  ) => {
    // 1) apply quick filter in parent
    onQuickFilter?.(filters);
    // 2) tell parent there's no category selected but pass label for breadcrumb
    onSelectCategory?.(null, label ?? null);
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
        className={`flex w-full items-center gap-3 text-sm py-2 px-2 rounded-md transition-colors ${
          active
            ? "bg-[#558f9e]/20 dark:bg-[#2c6b63]/20 text-[#1f5a52] dark:text-[#e6fbf7] font-semibold"
            : "text-gray-700 dark:text-gray-300 hover:text-[#558f9e] hover:bg-[#e0e1c6]/40 dark:hover:bg-gray-800"
        }`}
        aria-pressed={active}
        aria-label={`${label} filtrele`}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  };

  return (
    <aside className="col-span-3 space-y-6">
      <div className="bg-[#558f9e]/10 dark:bg-[#558f9e]/20 p-4 rounded-xl text-center">
        <h3 className="font-bold text-[#558f9e] dark:text-blue-300">
          Bağış Puanım
        </h3>
        <p className="text-3xl font-black text-[#558f9e] dark:text-blue-300 mt-2">
          {points}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Topluluğa katkıların için teşekkürler!
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white px-4 pb-4">
          Popüler Kategoriler
        </h2>

        <div className="grid grid-cols-2 gap-4 px-4">
          {visibleCategories.length === 0 ? (
            <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400 px-2">
              Kategori bulunamadı.
            </div>
          ) : (
            visibleCategories.map((cat) => {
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
                  aria-label={`Kategori ${cat.name}`}
                  className={`flex flex-col items-center justify-center p-3 text-center text-sm rounded-lg focus:outline-none transition-all transform ${
                    active
                      ? "bg-gradient-to-b from-[#558f9e]/25 to-[#558f9e]/12 dark:from-[#2c6b63]/30 dark:to-[#2c6b63]/12 shadow-lg scale-[1.03] ring-2 ring-[#558f9e] border border-[#d6e9e2]"
                      : "bg-transparent hover:bg-[#e0e1c6]/50 dark:hover:bg-gray-800"
                  } cursor-pointer`}
                >
                  {cat.iconUrl ? (
                    <img
                      src={cat.iconUrl}
                      alt={cat.name}
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <Icon size={28} className="text-[#558f9e]" />
                  )}
                  <span
                    className={`mt-1 text-sm ${
                      active
                        ? "text-[#1f5a52] dark:text-[#e6fbf7] font-semibold"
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
      </div>

      <div className="my-6 border-t border-[#e0e1c6] dark:border-gray-700" />

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white px-4 pb-4">
          Tüm İlanlar
        </h2>
        <div className="space-y-2 px-4">
          <QuickBtn
            label="Satılık"
            filters={{ "status.eq": "ACTIVE", "is_free.bool": false }}
            icon={<Tag size={18} />}
          />
          <QuickBtn
            label="Bağış"
            filters={{ "is_free.bool": true }}
            icon={<Heart size={18} />}
          />
          <QuickBtn
            label="Müzayede"
            filters={{ "is_negotiable.bool": true }}
            icon={<Gavel size={18} />}
          />
        </div>
      </div>

      {donationItems && donationItems.length > 0 && (
        <div className="px-4">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
            Bağış Örnekleri
          </h3>
          <div className="space-y-2">
            {donationItems.slice(0, 3).map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="w-10 h-10 bg-cover bg-center rounded"
                  style={{ backgroundImage: `url(${d.img})` }}
                />
                <div>
                  <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {d.title}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {d.loc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
