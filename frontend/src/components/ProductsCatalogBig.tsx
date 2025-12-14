// src/components/ProductsCatalogBig.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Grid3x3,
  List,
  ChevronLeft,
  ChevronRight,
  Heart,
  Eye,
  User,
} from "lucide-react";
import {
  getMyFavorites,
  createFavorite,
  removeFavorite,
} from "../api/favoritesService";
import { useAuth } from "../hooks/useAuth";
import LoginModal from "./LoginModal";
import type { ProductDto } from "../types/ProductDto";
import { searchProducts, makeSearchRequest } from "../api/productsService";

/* helpers */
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
function formatDate(iso?: string | null) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString();
  } catch {
    return iso;
  }
}
function normalizeImageValue(v: any): string | null {
  if (!v) return null;
  if (typeof v === "string") return v;
  if (typeof v === "object") {
    if (typeof v.url === "string") return v.url;
    if (typeof v.src === "string") return v.src;
    if (typeof v.path === "string") return v.path;
    try {
      if (typeof v.toString === "function") return String(v.toString());
    } catch {}
  }
  return null;
}

type Props = {
  pageSize?: number;
  initialFilters?: Record<string, any>;
  initialSort?: string;
  initialView?: "grid" | "list";
  selectedCategory?: string | number | null;
  selectedCategoryLabel?: string | null;
  onItemClick?: (p: ProductDto) => void;
  onClose?: () => void;
  className?: string;
};

export default function ProductsCatalogBig({
  pageSize = 9,
  initialFilters = {},
  initialSort = "createdAt,desc",
  initialView = "grid",
  onItemClick,
  className = "",
}: Props) {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [pageNo, setPageNo] = useState<number>(0);
  const [pageSizeState] = useState<number>(pageSize);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">(initialView);
  const { user } = useAuth();

  // productId -> favoriteId
  const [favoritesMap, setFavoritesMap] = useState<Record<number, number>>({});
  const [favLoading, setFavLoading] = useState<Record<number, boolean>>({});
  const [sort, setSort] = useState<string>(initialSort);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const buildFilters = useCallback(
    (page: number) =>
      makeSearchRequest({
        pageNo: page,
        pageSize: pageSizeState,
        sort,
        ...initialFilters,
      }),
    [initialFilters, pageSizeState, sort]
  );

  const fetchPage = useCallback(
    async (page: number, replace = false) => {
      const reqPage = Math.max(0, Math.floor(page));
      setLoading(true);
      setError(null);

      const filters = buildFilters(reqPage);

      try {
        const res = await searchProducts(filters, { timeoutMs: 15000 });
        const content = Array.isArray(res?.content) ? res.content : [];
        setProducts((prev) => (replace ? content : [...prev, ...content]));
        setPageNo(reqPage);
        setTotalPages(Math.max(1, Number(res?.totalPages ?? 1)));
        setTotalElements(Number(res?.totalElements ?? content.length));
      } catch (err: any) {
        if (err?.message !== "request-cancelled") {
          setError(err?.message ?? "Ürünler yüklenirken hata oluştu.");
        }
      } finally {
        setLoading(false);
      }
    },
    [buildFilters]
  );

  useEffect(() => {
    setProducts([]);
    setPageNo(0);
    setTotalPages(1);
    setTotalElements(0);
    fetchPage(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(initialFilters), sort, pageSizeState]);

  // load current user's favorites and build a map productId -> favoriteId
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
    const existingFavId = favoritesMap[productId];
    // prevent double clicks
    if (favLoading[productId]) return;
    setFavLoading((s) => ({ ...s, [productId]: true }));

    try {
      if (existingFavId) {
        // remove
        await removeFavorite(Number(existingFavId));
        setFavoritesMap((s) => {
          const copy = { ...s };
          delete copy[productId];
          return copy;
        });
      } else {
        // create and refresh favorites list (ensure we have favoriteId)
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
        } catch (e) {
          // ignore
        }
      }
    } catch (err) {
      // TODO: show toast
    } finally {
      setFavLoading((s) => ({ ...s, [productId]: false }));
    }
  };

  const goToPage = (p: number) => {
    const target = Math.max(0, Math.min(p, totalPages - 1));
    if (target === pageNo) return;
    setProducts([]);
    fetchPage(target, true);
  };

  const handlePrev = () => {
    if (pageNo <= 0) return;
    goToPage(pageNo - 1);
  };
  const handleNext = () => {
    if (pageNo >= totalPages - 1) return;
    goToPage(pageNo + 1);
  };

  const visibleProducts = products ?? [];

  const sortOptions = useMemo(
    () => [
      { value: "createdAt,desc", label: "Newest" },
      { value: "createdAt,asc", label: "Oldest" },
      { value: "price,asc", label: "Price: Low to High" },
      { value: "price,desc", label: "Price: High to Low" },
    ],
    []
  );

  const getImageUrl = (p: ProductDto): string | undefined => {
    // Prefer explicit main image if present
    const main = normalizeImageValue((p as any).mainImageUrl);
    if (main) return main ?? undefined;

    // Support arrays of strings or objects with url/src/path
    const arr = (p as any).images;
    if (Array.isArray(arr) && arr.length > 0) {
      // find first valid entry
      for (let i = 0; i < arr.length; i++) {
        const v = normalizeImageValue(arr[i]);
        if (v) return v ?? undefined;
      }
    }

    // Common single field fallbacks
    const v1 = normalizeImageValue((p as any).imageUrl);
    if (v1) return v1 ?? undefined;
    const v2 = normalizeImageValue((p as any).image);
    if (v2) return v2 ?? undefined;
    return undefined;
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
          <span className="text-sm font-medium">
            {totalElements > 0 ? `${totalElements} sonuç` : "Sonuç bulunamadı"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="text-sm font-semibold rounded-lg border-transparent bg-[#f0f5f2]/60 dark:bg-gray-800 focus:ring-0 focus:border-[#558f9e] py-1.5 pl-3 pr-8"
            aria-label="Sırala"
          >
            {sortOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            title="Grid view"
            onClick={() => setView("grid")}
            className={`p-2 rounded-lg transition ${
              view === "grid"
                ? "bg-[#558f9e] text-white shadow"
                : "text-gray-500 dark:text-gray-400 hover:bg-[#eef6f5]"
            }`}
            aria-pressed={view === "grid"}
          >
            <Grid3x3 size={18} />
          </button>

          <button
            title="List view"
            onClick={() => setView("list")}
            className={`p-2 rounded-lg transition ${
              view === "list"
                ? "bg-[#558f9e] text-white shadow"
                : "text-gray-500 dark:text-gray-400 hover:bg-[#eef6f5]"
            }`}
            aria-pressed={view === "list"}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {error && <div className="mb-4 text-sm text-red-500">Hata: {error}</div>}

      {/* Grid view */}
      {view === "grid" && (
        <>
          {loading && visibleProducts.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: Math.min(6, pageSizeState) }).map(
                (_, i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-lg bg-white dark:bg-gray-800 p-0"
                  >
                    <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-t-lg" />
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 w-3/4 mb-2 rounded" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 w-1/2 rounded" />
                    </div>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProducts.map((p) => {
                const image = getImageUrl(p);
                const firstName =
                  (p.user as any)?.firstName ??
                  (p as any)?.sellerFirstName ??
                  "";
                const lastName =
                  (p.user as any)?.lastName ?? (p as any)?.sellerLastName ?? "";
                const ownerName =
                  [firstName.trim(), lastName.trim()]
                    .filter(Boolean)
                    .join(" ") ||
                  (p.user as any)?.name ||
                  (p.user as any)?.username ||
                  "Kullanıcı";
                const listingType = (p as any)?.listingType;
                const isDonation =
                  listingType === "DONATION" || Boolean(p.isFree);
                const isAuction = Boolean((p as any)?.isNegotiable);
                const badgeLabel = isDonation
                  ? "Donation"
                  : isAuction
                  ? "Auction"
                  : "For Sale";
                const priceText = isDonation
                  ? "Donation"
                  : formatPrice(p.price as any);
                const createdLabel = formatDate(
                  p.createdAt ?? (p as any)?.created_at
                );

                return (
                  <article
                    key={String(p.id)}
                    className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-transparent hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 overflow-hidden cursor-pointer ring-1 ring-transparent group-hover:ring-[#558f9e]/20"
                    onClick={() => onItemClick?.(p)}
                    role="button"
                    aria-label={p.title ?? "Ürün"}
                  >
                    {/* image area */}
                    <div className="relative w-full h-80 md:h-96 lg:h-[28rem] bg-gray-100 dark:bg-gray-700 overflow-hidden">
                      {image ? (
                        <img
                          src={image}
                          alt={p.title ?? "ürün resmi"}
                          className="w-full h-full object-cover object-center"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <span className="text-sm">No image</span>
                        </div>
                      )}

                      {/* subtle gradient to improve text contrast */}
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

                      {/* price badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <div
                          className="px-2 py-1 text-xs font-bold text-white uppercase rounded"
                          style={{
                            backgroundColor:
                              "rgb(85 143 158 / var(--tw-bg-opacity, 1))",
                          }}
                        >
                          {badgeLabel}
                        </div>
                      </div>

                      {/* quick action (favorite / view) */}
                      <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
                        {typeof p.id !== "undefined" && (
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await toggleFavorite(Number(p.id));
                            }}
                            aria-label={
                              favoritesMap[Number(p.id)]
                                ? "Remove favorite"
                                : "Add to favorites"
                            }
                            className={`bg-white/90 dark:bg-black/60 p-2 rounded-full shadow-sm transition-transform duration-150 ${
                              favLoading[Number(p.id)]
                                ? "opacity-60"
                                : "hover:scale-105"
                            }`}
                          >
                            <Heart
                              size={16}
                              className={`${
                                favoritesMap[Number(p.id)]
                                  ? "text-red-600"
                                  : "text-gray-500 dark:text-gray-200"
                              } `}
                              {...(favoritesMap[Number(p.id)]
                                ? { fill: "currentColor", stroke: "none" }
                                : {})}
                            />
                          </button>
                        )}
                      </div>

                      <div className="absolute inset-0 flex items-end justify-end p-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto z-10">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onItemClick?.(p);
                          }}
                          className="bg-white/90 dark:bg-black/60 text-sm px-3 py-1 rounded-md backdrop-blur text-gray-800 dark:text-white flex items-center gap-2"
                          aria-label="Görüntüle"
                        >
                          <Eye size={14} /> Görüntüle
                        </button>
                      </div>
                    </div>

                    {/* content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-base line-clamp-2">
                            {p.title ?? "Başlıksız ürün"}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                            {p.description ?? ""}
                          </p>
                        </div>

                        <div className="text-right ml-3">
                          <div className="text-sm font-bold text-gray-900 dark:text-white">
                            {priceText}
                          </div>
                          <div className="text-[11px] text-gray-500 dark:text-gray-400">
                            {createdLabel}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="relative flex-shrink-0">
                            {normalizeImageValue(
                              (p.user as any)?.profilePhotoUrl
                            ) ? (
                              <img
                                src={
                                  normalizeImageValue(
                                    (p.user as any)?.profilePhotoUrl
                                  ) as string
                                }
                                alt={ownerName}
                                className="w-8 h-8 rounded-full object-cover bg-gray-200 dark:bg-gray-700"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                <User
                                  size={16}
                                  className="text-gray-500 dark:text-gray-400"
                                />
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 min-w-0">
                            <div className="font-medium text-[13px] text-gray-800 dark:text-gray-200 truncate">
                              {ownerName}
                            </div>
                            <div className="text-[11px] truncate">
                              {p.meetingLocation ?? ""}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onItemClick?.(p);
                            }}
                            className="text-xs px-3 py-1 rounded-md bg-[#eef6f5] hover:bg-[#e0efe6] dark:bg-gray-700 dark:hover:bg-gray-600"
                          >
                            Detay
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* List view */}
      {view === "list" && (
        <div className="flex flex-col gap-4">
          {visibleProducts.map((p) => (
            <div
              key={String(p.id)}
              className="flex gap-4 items-center bg-white dark:bg-gray-800 rounded-xl p-4 border border-transparent hover:shadow-md transition"
              onClick={() => onItemClick?.(p)}
            >
              <div className="w-44 md:w-56 h-32 md:h-36 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden flex-shrink-0 relative">
                {getImageUrl(p) ? (
                  <img
                    src={getImageUrl(p) as string}
                    alt={p.title ?? "ürün resmi"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span className="text-sm">Resim yok</span>
                  </div>
                )}
                {typeof p.id !== "undefined" && (
                  <div className="absolute top-2 right-2 z-20">
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await toggleFavorite(Number(p.id));
                      }}
                      aria-label={
                        favoritesMap[Number(p.id)]
                          ? "Remove favorite"
                          : "Add to favorites"
                      }
                      className={`bg-white/90 dark:bg-black/60 p-2 rounded-full shadow-sm transition-transform duration-150 ${
                        favLoading[Number(p.id)]
                          ? "opacity-60"
                          : "hover:scale-105"
                      }`}
                    >
                      <Heart
                        size={16}
                        className={`${
                          favoritesMap[Number(p.id)]
                            ? "text-red-600"
                            : "text-gray-500 dark:text-gray-200"
                        } `}
                        {...(favoritesMap[Number(p.id)]
                          ? { fill: "currentColor", stroke: "none" }
                          : {})}
                      />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 line-clamp-2">
                      {p.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-3">
                      {(p.description ?? "").slice(0, 240)}
                      {(p.description ?? "").length > 240 ? "…" : ""}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold">
                      {(() => {
                        const lt = (p as any)?.listingType;
                        const donation = lt === "DONATION" || Boolean(p.isFree);
                        const auction = Boolean((p as any)?.isNegotiable);
                        return donation
                          ? "Donation"
                          : auction
                          ? "Auction"
                          : formatPrice(p.price as any);
                      })()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(p.createdAt ?? (p as any)?.created_at)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {(p.user as any)?.firstName ?? (p.user as any)?.name ?? ""}
                    {p.meetingLocation ? ` · ${p.meetingLocation}` : ""}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onItemClick?.(p);
                      }}
                      className="text-xs px-3 py-1 rounded bg-[#eef6f5] hover:bg-[#e0efe6] dark:bg-gray-700"
                    >
                      Detay
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          onClick={handlePrev}
          disabled={pageNo <= 0 || loading}
          className="flex items-center gap-2 px-3 py-1 rounded-md text-gray-600 disabled:opacity-50 hover:bg-[#eef6f5] dark:hover:bg-gray-800"
          aria-label="Önceki sayfa"
        >
          <ChevronLeft size={16} /> Prev
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }).map((_, idx) => {
            if (
              Math.abs(idx - pageNo) > 3 &&
              idx !== 0 &&
              idx !== totalPages - 1
            ) {
              if (idx === pageNo - 4 || idx === pageNo + 4) {
                return (
                  <span key={idx} className="px-2 text-sm text-gray-500">
                    ...
                  </span>
                );
              }
              return null;
            }
            return (
              <button
                key={idx}
                onClick={() => goToPage(idx)}
                className={`px-3 py-1 rounded-full text-sm ${
                  idx === pageNo
                    ? "bg-[#558f9e] text-white"
                    : "text-gray-600 hover:bg-[#eef6f5]"
                }`}
                disabled={loading}
                aria-current={idx === pageNo ? "page" : undefined}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleNext}
          disabled={pageNo >= totalPages - 1 || loading}
          className="flex items-center gap-2 px-3 py-1 rounded-md text-gray-600 disabled:opacity-50 hover:bg-[#eef6f5] dark:hover:bg-gray-800"
          aria-label="Sonraki sayfa"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>

      {loading && visibleProducts.length > 0 && (
        <div className="mt-3 text-center text-sm text-gray-500">
          Yükleniyor...
        </div>
      )}

      {/* Login Modal for protected actions */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="Favorilere eklemek için giriş yapmalısınız"
      />
    </div>
  );
}
