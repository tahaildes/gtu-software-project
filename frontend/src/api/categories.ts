import api from "./axios";
import type { RestResponse, CategoryResponseDTO } from "../types/api";

export async function fetchCategories() {
  const res = await api.get<RestResponse<CategoryResponseDTO[]>>("/categories");
  console.log(res.data);
  return res.data.data;
}
