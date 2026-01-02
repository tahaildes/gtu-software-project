// src/components/ProductsCatalog.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Heart,
  Grid3x3,
  List,
  ChevronLeft,
  ChevronRight,
  User,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import LoginModal from "./LoginModal";
import CountdownDisplay from "./CountdownDisplay";
import {
  getMyFavorites,
  createFavorite,
  removeFavorite,
} from "../api/favoritesService";
import { searchProducts, makeSearchRequest } from "../api/productsService";
import type { ProductDto } from "../types/ProductDto";

// helpers similar to ProductsCatalogBig
function normalizeImageValue(v: any): string | null {
  if (!v) return null;
  if (typeof v === "string") return v;
  if (typeof v === "object") {
    if (typeof v.url === "string") return v.url;
    if (typeof v.src === "string") return v.src;
    if (typeof v.path === "string") return v.path;
    try {
      if (typeof v.toString === "function") return String(v.toString());
    } catch { }
  }
  return null;
}

function formatPrice(p: number | string | undefined | null) {
  if (p == null || p === "") return "";
  const n = Number(p);
  if (!Number.isFinite(n)) return String(p);
  return (
    n.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " ₺"
  );
}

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
  const { user } = useAuth();
  const [favoritesMap, setFavoritesMap] = useState<Record<number, number>>({});
  const [favLoading, setFavLoading] = useState<Record<number, boolean>>({});
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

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
      // No longer calling setPageNo(res.pageNo ?? page)
    } catch (e: any) {
      if ((e as Error).message === "request-cancelled") return;
      setError(e?.message ?? "Error during request");
    } finally {
      setLoading(false);
    }
  }

  // load current user's favorites
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!user?.userId) {
        if (mounted) setFavoritesMap({});
        return;
      }
      try {
        const res = await getMyFavorites({ pageNo: 0, pageSize: 1000 });
        if (!mounted) return;
        const map: Record<number, number> = {};
        (res?.content ?? []).forEach((f: any) => {
          const pid = Number(f?.product_id ?? f?.productId ?? f?.productId);
          const fid = Number(
            f?.favorite_id ?? f?.favoriteId ?? f?.id ?? f?.favoriteId
          );
          if (pid) map[pid] = fid;
        });
        setFavoritesMap(map);
      } catch (e) {
        // ignore
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [user?.userId]);

  const toggleFavorite = async (productId: number) => {
    if (!user?.userId) {
      setShowLoginModal(true);
      return;
    }
    const existing = favoritesMap[productId];
    if (favLoading[productId]) return;
    setFavLoading((s) => ({ ...s, [productId]: true }));
    try {
      if (existing) {
        await removeFavorite(Number(existing));
        setFavoritesMap((s) => {
          const copy = { ...s };
          delete copy[productId];
          return copy;
        });
      } else {
        await createFavorite(Number(productId));
        try {
          const res = await getMyFavorites({ pageNo: 0, pageSize: 1000 });
          const map: Record<number, number> = {};
          (res?.content ?? []).forEach((f: any) => {
            const pid = Number(f?.product_id ?? f?.productId ?? f?.productId);
            const fid2 = Number(
              f?.favorite_id ?? f?.favoriteId ?? f?.id ?? f?.favoriteId
            );
            if (pid) map[pid] = fid2;
          });
          setFavoritesMap(map);
        } catch (e) { }
      }
    } catch (e) {
      // ignore
    } finally {
      setFavLoading((s) => ({ ...s, [productId]: false }));
    }
  };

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
    const main = normalizeImageValue((p as any).mainImageUrl);
    if (main) return main;
    const arr = (p as any).images;
    if (Array.isArray(arr) && arr.length > 0) {
      for (let i = 0; i < arr.length; i++) {
        const v = normalizeImageValue(arr[i]);
        if (v) return v;
      }
    }
    const v1 = normalizeImageValue((p as any).imageUrl);
    if (v1) return v1;
    const v2 = normalizeImageValue((p as any).image);
    if (v2) return v2;
    return "";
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
          <div
            className="absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white uppercase rounded"
            style={{
              backgroundColor: "rgb(85 143 158 / var(--tw-bg-opacity, 1))",
            }}
          >
            {(() => {
              const donation =
                Boolean(p.isFree) || (p as any)?.listingType === "DONATION";
              const auction = Boolean((p as any)?.isNegotiable);
              return donation ? "Donation" : auction ? "Auction" : "For Sale";
            })()}
          </div>

          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button className="p-2 rounded-full bg-white/20 text-white backdrop-blur-sm">
              <Eye size={20} />
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(Number(p.id));
            }}
            aria-label={
              favoritesMap[Number(p.id)]
                ? "Remove favorite"
                : "Add to favorites"
            }
            className={`absolute top-2 right-2 p-1.5 rounded-full bg-white/20 text-white backdrop-blur-sm transition-transform duration-150 ${favLoading[Number(p.id)] ? "opacity-60" : "hover:scale-105"
              }`}
          >
            <Heart
              size={18}
              className={`${favoritesMap[Number(p.id)] ? "text-red-600" : "text-white"
                } `}
              {...(favoritesMap[Number(p.id)]
                ? { fill: "currentColor", stroke: "none" }
                : {})}
            />
          </button>
        </div>

        <div className="p-4">
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {p.title}
          </p>
          <CountdownDisplay product={p} className="mt-1" />
          <p className="text-lg font-bold text-gray-900 dark:text-white mt-2">
            {(() => {
              const donation =
                Boolean(p.isFree) || (p as any)?.listingType === "DONATION";
              return donation ? "Donation" : formatPrice(p.price as any);
            })()}
          </p>

          <div className="flex items-center gap-2 mt-2">
            {(p.user && (p.user as any)?.avatarUrl) || (p as any)?.sellerProfilePhotoUrl ? (
              <div
                className="w-6 h-6 rounded-full bg-cover bg-center"
                style={{
                  backgroundImage: `url("${(p.user as any)?.avatarUrl ?? (p as any)?.sellerProfilePhotoUrl}")`,
                }}
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <User size={14} className="text-gray-500 dark:text-gray-400" />
              </div>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {[
                (p.user as any)?.firstName ?? (p as any)?.sellerFirstName ?? "",
                (p.user as any)?.lastName ?? (p as any)?.sellerLastName ?? "",
              ]
                .filter(Boolean)
                .join(" ") ||
                (p.user as any)?.name ||
                ""}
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
          className="w-28 min-w-[7rem] h-28 bg-cover bg-center rounded relative"
          style={{ backgroundImage: `url("${img}")` }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(Number(p.id));
            }}
            aria-label={
              favoritesMap[Number(p.id)]
                ? "Remove favorite"
                : "Add to favorites"
            }
            className={`absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-gray-800 dark:bg-black/60 transition-transform duration-150 ${favLoading[Number(p.id)] ? "opacity-60" : "hover:scale-105"
              }`}
          >
            <Heart
              size={16}
              className={`${favoritesMap[Number(p.id)] ? "text-red-600" : "text-gray-600"
                } `}
              {...(favoritesMap[Number(p.id)]
                ? { fill: "currentColor", stroke: "none" }
                : {})}
            />
          </button>
        </div>
        <div className="flex-1">
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {p.title}
          </p>
          <CountdownDisplay product={p} className="mt-1" />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {p.description ?? ""}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm font-bold">
              {(() => {
                const donation =
                  Boolean(p.isFree) || (p as any)?.listingType === "DONATION";
                return donation ? "Donation" : formatPrice(p.price as any);
              })()}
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
            className={`p-2 rounded-lg ${view === "grid"
              ? "bg-[#558f9e] text-white"
              : "text-gray-500 dark:text-gray-400"
              }`}
            onClick={() => setView("grid")}
          >
            <Grid3x3 size={20} />
          </button>
          <button
            className={`p-2 rounded-lg ${view === "list"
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
        <div className="py-8 text-center text-sm text-gray-500">Loading...</div>
      )}
      {error && (
        <div className="py-8 text-center text-sm text-red-500">
          Error: {error}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="py-8 text-center text-sm text-gray-500">
          No products found.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div
          className={
            view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6" : "flex flex-col gap-4"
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
              className={`flex size-9 items-center justify-center rounded-full text-sm ${p === pageNo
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

      {/* Login Modal for protected actions */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="You need to log in to add to favorites"
      />
    </div>
  );
}
