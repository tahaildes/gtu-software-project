import api from "./axios";
import type {
  RestResponse,
  CategoryResponseDTO,
  SubCategoryResponseDTO,
} from "../types/api";

export async function fetchCategories() {
  const res = await api.get<RestResponse<CategoryResponseDTO[]>>("/categories");
  return res.data.data;
}

export async function fetchSubcategories() {
  const res = await api.get<RestResponse<SubCategoryResponseDTO[]>>(
    "/categories/subcategories"
  );
  return res.data.data;
}
