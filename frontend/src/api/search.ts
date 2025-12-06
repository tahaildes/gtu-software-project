// src/api/search.ts
import api from "./axios";
import type { Product } from "../types/product";

export const searchProducts = async (
  query: string,
  category: string
): Promise<Product[]> => {
  const res = await api.post(
    "/search",
    { query, category },
    { headers: { "Content-Type": "application/json" } }
  );
  return res.data?.data ?? res.data ?? [];
};
