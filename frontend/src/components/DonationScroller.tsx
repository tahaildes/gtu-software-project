// src/components/DonationsScroller.tsx
import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";
import {
  searchProducts,
  makeDonationSearchRequest,
} from "../api/productsService";
import type { ProductDto } from "../types/ProductDto";
import axios from "axios";

export type DonationItem = {
  id: number | string;
  title: string;
  img?: string | null;
  loc?: string | null;
  createdAt?: string | null;
};

type Props = {
  title?: string;
  pageSize?: number;
  initialFilters?: Record<string, any>;
  className?: string;
};

export default function DonationsScroller({
  title = "Dayanışma Köşesi",
  pageSize = 5,
  initialFilters = {},
  className = "",
}: Props) {
  const [items, setItems] = useState<DonationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const mapProductToDonation = (p: ProductDto): DonationItem => ({
    id: p.id,
    title: p.title ?? p.description ?? "Başlıksız ürün",
    img:
      p.images?.[0]?.url ??
      (p.imageUrl as string | undefined) ??
      (p.image as string | undefined) ??
      null,
    loc: (p as any).meetingLocation ?? (p as any).meeting_location ?? null,
    createdAt: p.createdAt ?? (p as any).created_at ?? null,
  });

  const fetchItems = async () => {
    setLoading(true);
    setError(null);

    try {
      const payload = makeDonationSearchRequest({
        pageNo: 0,
        pageSize,
        ...initialFilters,
      });
      const res = await searchProducts(payload);
      if (!mountedRef.current) return;
      const pageItems = (res.content ?? []).map(mapProductToDonation);
      setItems(pageItems);
    } catch (err: any) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 401 || status === 403)
          setError("Erişim reddedildi. Giriş yapmanız gerekebilir.");
        else
          setError(
            err.response?.data?.message ?? err.message ?? "İstek başarısız oldu"
          );
      } else {
        setError(err?.message ?? "İstek başarısız oldu");
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [pageSize, JSON.stringify(initialFilters)]);

  // Drag scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let isDown = false,
      startX = 0,
      scrollLeft = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDown = true;
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
      container.classList.add("cursor-grabbing");
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - container.offsetLeft;
      container.scrollLeft = scrollLeft - (x - startX);
    };
    const onMouseUpOrLeave = () => {
      isDown = false;
      container.classList.remove("cursor-grabbing");
    };

    container.addEventListener("mousedown", onMouseDown);
    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseup", onMouseUpOrLeave);
    container.addEventListener("mouseleave", onMouseUpOrLeave);

    // Touch
    container.addEventListener("touchstart", (e) => {
      isDown = true;
      startX = e.touches[0].pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
    });
    container.addEventListener("touchmove", (e) => {
      if (!isDown) return;
      const x = e.touches[0].pageX - container.offsetLeft;
      container.scrollLeft = scrollLeft - (x - startX);
    });
    container.addEventListener("touchend", () => {
      isDown = false;
    });

    return () => {
      container.removeEventListener("mousedown", onMouseDown);
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseup", onMouseUpOrLeave);
      container.removeEventListener("mouseleave", onMouseUpOrLeave);
    };
  }, []);

  return (
    <div className={`p-4 rounded-xl ${className}`}>
      <h3 className="text-xl font-bold text-[#469088] mb-3">{title}</h3>
      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
      {loading && <p className="text-sm text-gray-500 mb-2">Yükleniyor...</p>}

      <div
        ref={containerRef}
        className="flex gap-4 overflow-x-auto scrollbar-none -mx-1 cursor-grab"
        style={{ scrollBehavior: "smooth" }}
      >
        {items.map((it) => (
          <div
            key={it.id}
            className="min-w-[calc(20%-0.8rem)] snap-start group bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-[#e0e1c6] dark:border-gray-700 flex-shrink-0"
          >
            <div
              className="relative w-full aspect-square bg-cover bg-center"
              style={{ backgroundImage: `url("${it.img ?? ""}")` }}
            >
              <div className="absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white uppercase bg-[#469088] rounded">
                Free
              </div>
              <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button className="p-2 rounded-full bg-white/20 text-white backdrop-blur-sm">
                  <Eye size={18} />
                </button>
              </div>
            </div>
            <div className="p-3">
              <p className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                {it.title}
              </p>
              {it.loc && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {it.loc}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
