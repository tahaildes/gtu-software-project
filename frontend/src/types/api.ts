// src/types/api.ts

// Backend'in gönderdiği genel response formatı
export interface RestResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Category DTO
export interface CategoryResponseDTO {
  id: number;
  name: string;
  description: string | null;
  iconUrl: string | null;
  orderIndex: number | null;
  isActive: boolean;
}

// Subcategory DTO (backend'de varsa)
export interface SubCategoryResponseDTO {
  id: number;
  name: string;
  description: string | null;
  iconUrl: string | null;
  orderIndex: number | null;
  isActive: boolean;
  parentCategoryId: number;
}
