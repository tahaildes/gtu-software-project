// src/components/Sidebar.tsx
import React from "react";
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
  showInactive?: boolean; // opsiyonel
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
}: Props) {
  const { user } = useAuth();
  const points = user?.donationPoints ?? 0;

  const visibleCategories = categories
    .filter((c) => (showInactive ? true : Boolean(c.isActive)))
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    .slice(0, 6); // popüler olarak ilk 6 göster (isteğe bağlı)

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
          {visibleCategories.map((cat) => {
            const Icon = getIconComponentForCategory(cat.name);
            return (
              <a
                key={cat.id ?? cat.name ?? Math.random()} // fallback olarak name veya random
                className="flex flex-col items-center justify-center p-3 text-center text-sm text-gray-700 dark:text-gray-300 hover:bg-[#e0e1c6]/50 dark:hover:bg-gray-800 rounded-lg"
                href={`#category-${cat.id}`}
                title={cat.description ?? cat.name}
              >
                {cat.iconUrl ? (
                  <img
                    src={cat.iconUrl}
                    alt={cat.name}
                    className="w-8 h-8 object-contain"
                  />
                ) : (
                  <Icon size={30} className="text-[#558f9e]" />
                )}
                <span className="mt-1">{cat.name}</span>
              </a>
            );
          })}
        </div>
      </div>

      <div className="my-6 border-t border-[#e0e1c6] dark:border-gray-700" />

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white px-4 pb-4">
          Tüm İlanlar
        </h2>
        <div className="space-y-2 px-4">
          <a
            className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-[#558f9e]"
            href="#"
          >
            <Tag size={20} /> Satılık
          </a>
          <a
            className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-[#558f9e]"
            href="#"
          >
            <Heart size={20} /> Bağış
          </a>
          <a
            className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-[#558f9e]"
            href="#"
          >
            <Gavel size={20} /> Müzayede
          </a>
        </div>
      </div>
    </aside>
  );
}
