import api from "./axios"; // axios instance
import axios from "axios"; // axios util (isAxiosError)
import type { ProductDto } from "../types/ProductDto";
import type { ProductCreateRequestDTO } from "../types/ProductDto"; // ⭐ ADDED

/** Search request: dynamic keys allowed */
export type SearchRequest = {
  pageNo?: number;
  pageSize?: number;
  sort?: string;
  [key: string]: any;
};

/** Generic pageable response */
export type SearchResponse<T> = {
  content: T[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};

function isCanceledError(err: any): boolean {
  return (
    err?.name === "CanceledError" ||
    err?.code === "ERR_CANCELED" ||
    err?.message === "request-cancelled" ||
    (axios.isAxiosError(err) && (err as any).code === "ERR_CANCELED")
  );
}

export async function searchProducts(
  filters: SearchRequest,
  opts?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<SearchResponse<ProductDto>> {
  const controller = new AbortController();
  const externalSignal = opts?.signal;
  const onExternalAbort = () => controller.abort();

  let timerId: number | undefined;

  try {
    // If external signal is already aborted, abort controller immediately
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener("abort", onExternalAbort);
      }
    }

    if (opts?.timeoutMs && opts.timeoutMs > 0) {
      timerId = window.setTimeout(() => controller.abort(), opts.timeoutMs);
    }

    const res = await api.post("/products/search", filters ?? {}, {
      signal: controller.signal,
    });

    const data = res.data ?? {};

    const rawContent: any[] = Array.isArray(data.content)
      ? data.content
      : Array.isArray(data)
        ? data
        : Array.isArray(data.items)
          ? data.items
          : [];

    const content: ProductDto[] = rawContent as ProductDto[];

    return {
      content,
      pageNo: Number(data.pageNo ?? data.page ?? 0),
      pageSize: Number(
        data.pageSize ?? data.size ?? filters.pageSize ?? content.length
      ),
      totalElements: Number(data.totalElements ?? data.total ?? content.length),
      totalPages: Number(data.totalPages ?? 1),
      last: Boolean(data.last ?? false),
    };
  } catch (err: any) {
    if (isCanceledError(err)) throw new Error("request-cancelled");
    throw err;
  } finally {
    if (timerId) window.clearTimeout(timerId);
    if (externalSignal) {
      try {
        externalSignal.removeEventListener("abort", onExternalAbort);
      } catch (e) {
        // ignore (some environments may not support removeEventListener)
      }
    }
  }
}

/** Create product */
export async function createProduct(
  payload: ProductCreateRequestDTO,
  opts?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<void> {
  const controller = new AbortController();
  const externalSignal = opts?.signal;
  const onExternalAbort = () => controller.abort();

  let timerId: number | undefined;

  try {
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener("abort", onExternalAbort);
      }
    }

    if (opts?.timeoutMs && opts.timeoutMs > 0) {
      timerId = window.setTimeout(() => controller.abort(), opts.timeoutMs);
    }

    // Backend expects ProductCreateRequestDTO in body
    await api.post("/products/create", payload, { signal: controller.signal });
  } catch (err: any) {
    if (isCanceledError(err)) throw new Error("request-cancelled");
    throw err;
  } finally {
    if (timerId) window.clearTimeout(timerId);
    if (externalSignal) {
      try {
        externalSignal.removeEventListener("abort", onExternalAbort);
      } catch (e) {
        // ignore
      }
    }
  }
}

/** Get product by ID */
export async function getProductById(
  id: number,
  opts?: { signal?: AbortSignal }
): Promise<ProductDto> {
  try {
    const res = await api.get(`/products/${id}`, { signal: opts?.signal });
    return res.data ?? res.data?.data ?? res;
  } catch (err: any) {
    if (isCanceledError(err)) throw new Error("request-cancelled");
    throw err;
  }
}


/** Increment product view count (auth required) */
export async function incrementProductView(
  id: number,
  opts?: { signal?: AbortSignal }
): Promise<number> {
  try {
    const res = await api.post(`/products/${id}/view`, null, {
      signal: opts?.signal,
    });
    const data = res?.data ?? {};
    // RestResponse<T>: data may live at data.data
    const value = data?.data ?? data;
    return Number(value);
  } catch (err: any) {
    if (isCanceledError(err)) throw new Error("request-cancelled");
    throw err;
  }
}

/** Donation search builder */
export function makeDonationSearchRequest(
  overrides?: Partial<SearchRequest>
): SearchRequest {
  return {
    pageNo: overrides?.pageNo ?? 0,
    pageSize: overrides?.pageSize ?? 5,
    sort: overrides?.sort ?? "createdAt,desc",
    "isFree.bool": true,
    ...(overrides ?? {}),
  };
}

/** Generic search builder */
export function makeSearchRequest(
  overrides?: Partial<SearchRequest>
): SearchRequest {
  return {
    pageNo: overrides?.pageNo ?? 0,
    pageSize: overrides?.pageSize ?? 10,
    sort: overrides?.sort ?? "createdAt,desc",
    ...(overrides ?? {}),
  };
}

export default {
  searchProducts,
  createProduct,
  getProductById,
  incrementProductView,
  makeDonationSearchRequest,
  makeSearchRequest,
};
