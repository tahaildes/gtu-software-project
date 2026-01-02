// src/components/DonationsScroller.tsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  product?: ProductDto;
};

type Props = {
  title?: string;
  pageSize?: number;
  initialFilters?: Record<string, any>;
  className?: string;
};

export default function DonationsScroller({
  title = "Solidarity Corner",
  pageSize = 5,
  initialFilters = {},
  className = "",
}: Props) {
  const navigate = useNavigate();
  const [items, setItems] = useState<DonationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Normalize any image-ish value into a string URL
  const normalizeImageValue = (v: any): string | null => {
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
  };

  const getImage = (p: ProductDto): string | null => {
    const main = normalizeImageValue((p as any).mainImageUrl);
    if (main) return main;

    const arr = (p as any).images;
    if (Array.isArray(arr) && arr.length > 0) {
      for (let i = 0; i < arr.length; i++) {
        const v = normalizeImageValue(arr[i]);
        if (v) return v;
      }
    }

    const imageUrls = (p as any).imageUrls;
    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      const v = normalizeImageValue(imageUrls[0]);
      if (v) return v;
    }

    const v1 = normalizeImageValue((p as any).imageUrl);
    if (v1) return v1;

    const v2 = normalizeImageValue((p as any).image);
    if (v2) return v2;

    return null;
  };

  const mapProductToDonation = (p: ProductDto): DonationItem => ({
    id: p.id,
    title: p.title ?? p.description ?? "Untitled item",
    img: getImage(p),
    loc: (p as any).meetingLocation ?? (p as any).meeting_location ?? null,
    createdAt: p.createdAt ?? (p as any).created_at ?? null,
    product: p,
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
          setError("Access denied. You may need to log in.");
        else
          setError(
            err.response?.data?.message ?? err.message ?? "Request failed"
          );
      } else {
        setError(err?.message ?? "Request failed");
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [pageSize, JSON.stringify(initialFilters)]);

  const handleNavigate = (donation: DonationItem) => {
    const state = donation.product
      ? { state: { product: donation.product } }
      : undefined;
    navigate(`/product/${donation.id}`, state);
  };

  return (
    <div className={`p-4 rounded-xl ${className}`}>
      <h3 className="text-xl font-bold text-[#469088] mb-3">{title}</h3>
      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
      {loading && <p className="text-sm text-gray-500 mb-2">Loading...</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        {items.map((it) => (
          <div
            key={it.id}
            onClick={() => handleNavigate(it)}
            className="group bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-[#e0e1c6] dark:border-gray-700 cursor-pointer hover:shadow-lg transition-shadow"
          >
            <div
              className="relative w-full aspect-square bg-cover bg-center"
              style={{ backgroundImage: `url("${it.img ?? ""}")` }}
            >
              <div className="absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white uppercase bg-[#469088] rounded">
                Donation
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
