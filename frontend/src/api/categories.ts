import api from "./axios";
import type { RestResponse, CategoryResponseDTO } from "../types/api";

export async function fetchCategories() {
  const res = await api.get<RestResponse<CategoryResponseDTO[]>>("/categories");
  return res.data.data;
}
