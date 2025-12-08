// src/components/ProductsCatalog.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Heart,
  Grid3x3,
  List,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { searchProducts, makeSearchRequest } from "../api/productsService";
import type { ProductDto } from "../types/ProductDto";

type Props = {
  pageSize?: number;
  initialFilters?: Record<string, any>;
  initialSort?: string;
  initialView?: "grid" | "list";
  onItemClick?: (p: ProductDto) => void;
  className?: string;
};

export default function ProductsCatalog({
  pageSize = 9,
  initialFilters = {},
  initialSort = "createdAt,desc",
  initialView = "grid",
  onItemClick,
  className = "",
}: Props) {
  const [view, setView] = useState<"grid" | "list">(initialView);
  const [sort, setSort] = useState<string>(initialSort);
  const [pageNo, setPageNo] = useState<number>(0);
  const [items, setItems] = useState<ProductDto[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sortOptions = useMemo(
    () => [
      { label: "Newest", value: "createdAt,desc" },
      { label: "Price: Low to High", value: "price,asc" },
      { label: "Price: High to Low", value: "price,desc" },
      { label: "Popular", value: "favoriteCount,desc" },
    ],
    []
  );

  async function loadPage(page: number) {
    setLoading(true);
    setError(null);
    try {
      const payload = makeSearchRequest({
        pageNo: page,
        pageSize,
        sort,
        ...initialFilters,
      });
      const res = await searchProducts(payload);
      setItems(res.content ?? []);
      setTotalPages(res.totalPages ?? 1);
      // ❌ artık setPageNo(res.pageNo ?? page) yapmıyoruz
    } catch (e: any) {
      if ((e as Error).message === "request-cancelled") return;
      setError(e?.message ?? "İstek sırasında hata oluştu");
    } finally {
      setLoading(false);
    }
  }

  // initial load & sort/filter change
  useEffect(() => {
    setPageNo(0);
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, JSON.stringify(initialFilters), pageSize]);

  // page change
  useEffect(() => {
    if (pageNo >= 0) loadPage(pageNo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNo]);

  function onSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setSort(e.target.value);
    setPageNo(0);
  }

  function getImage(p: ProductDto) {
    return (
      (p.images?.[0] as any)?.url ??
      (Array.isArray(p.images) && typeof p.images[0] === "string"
        ? p.images[0]
        : undefined) ??
      p.imageUrl ??
      p.image ??
      ""
    );
  }

  function renderCard(p: ProductDto) {
    const img = getImage(p);
    return (
      <div
        key={p.id}
        className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-[#e0e1c6] dark:border-gray-700"
        onClick={() => onItemClick?.(p)}
      >
        <div
          className="relative w-full aspect-square bg-cover bg-center"
          style={{ backgroundImage: `url("${img}")` }}
        >
          <div className="absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white uppercase bg-[#469088] rounded">
            {p.isFree ? "Free" : p.status ?? "Item"}
          </div>

          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button className="p-2 rounded-full bg-white/20 text-white backdrop-blur-sm">
              <Eye size={20} />
            </button>
          </div>

          <button className="absolute top-2 right-2 p-1.5 rounded-full bg-white/20 text-white backdrop-blur-sm">
            <Heart size={18} />
          </button>
        </div>

        <div className="p-4">
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {p.title}
          </p>
          <p className="text-lg font-bold text-gray-900 dark:text-white">
            {p.isFree ? "Donation" : p.price ? `$${p.price}` : ""}
          </p>

          <div className="flex items-center gap-2 mt-2">
            {p.user && (p.user as any)?.avatarUrl && (
              <div
                className="w-6 h-6 rounded-full bg-cover bg-center"
                style={{
                  backgroundImage: `url("${(p.user as any).avatarUrl}")`,
                }}
              />
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {(p.user as any)?.firstName ?? (p.user as any)?.name ?? ""}
            </p>
          </div>

          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
            <span>{p.meetingLocation ?? ""}</span>
            <span>•</span>
            <span>
              {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}
            </span>
          </div>
        </div>
      </div>
    );
  }

  function renderListItem(p: ProductDto) {
    const img = getImage(p);
    return (
      <div
        key={p.id}
        className="flex gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-[#e0e1c6] dark:border-gray-700"
        onClick={() => onItemClick?.(p)}
      >
        <div
          className="w-28 min-w-[7rem] h-28 bg-cover bg-center rounded"
          style={{ backgroundImage: `url("${img}")` }}
        />
        <div className="flex-1">
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {p.title}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {p.description ?? ""}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm font-bold">
              {p.isFree ? "Donation" : p.price ? `$${p.price}` : ""}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {p.meetingLocation ?? ""}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const visiblePages = (() => {
    const pages: number[] = [];
    const maxButtons = 7;
    const total = Math.max(1, totalPages);
    let start = Math.max(0, pageNo - Math.floor(maxButtons / 2));
    let end = Math.min(total - 1, start + maxButtons - 1);
    if (end - start < maxButtons - 1)
      start = Math.max(0, end - (maxButtons - 1));
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  })();

  return (
    <div className={className}>
      {/* controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Sort by:
          </span>
          <select
            value={sort}
            onChange={onSortChange}
            className="text-sm font-bold rounded-lg border-transparent bg-[#e0e1c6]/50 dark:bg-gray-800 focus:ring-0 focus:border-[#558f9e] py-1.5 pl-3 pr-8"
          >
            {sortOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={`p-2 rounded-lg ${
              view === "grid"
                ? "bg-[#558f9e] text-white"
                : "text-gray-500 dark:text-gray-400"
            }`}
            onClick={() => setView("grid")}
          >
            <Grid3x3 size={20} />
          </button>
          <button
            className={`p-2 rounded-lg ${
              view === "list"
                ? "bg-[#558f9e] text-white"
                : "text-gray-500 dark:text-gray-400"
            }`}
            onClick={() => setView("list")}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      {/* listing */}
      {loading && (
        <div className="py-8 text-center text-sm text-gray-500">
          Yükleniyor...
        </div>
      )}
      {error && (
        <div className="py-8 text-center text-sm text-red-500">
          Hata: {error}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="py-8 text-center text-sm text-gray-500">
          Ürün bulunamadı.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div
          className={
            view === "grid" ? "grid grid-cols-3 gap-6" : "flex flex-col gap-4"
          }
        >
          {items.map((p) =>
            view === "grid" ? renderCard(p) : renderListItem(p)
          )}
        </div>
      )}

      {/* pagination */}
      <div className="flex items-center justify-center p-4">
        <nav className="flex items-center space-x-1">
          <button
            onClick={() => setPageNo((s) => Math.max(0, s - 1))}
            className="flex size-9 items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
          >
            <ChevronLeft size={16} />
          </button>

          {visiblePages.map((p) => (
            <button
              key={p}
              onClick={() => setPageNo(p)}
              className={`flex size-9 items-center justify-center rounded-full text-sm ${
                p === pageNo
                  ? "font-bold bg-[#558f9e] text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-[#e0e1c6]"
              }`}
            >
              {p + 1}
            </button>
          ))}

          <button
            onClick={() => setPageNo((s) => Math.min(totalPages - 1, s + 1))}
            className="flex size-9 items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-[#e0e1c6] dark:hover:bg-gray-800"
          >
            <ChevronRight size={16} />
          </button>
        </nav>
      </div>
    </div>
  );
}
