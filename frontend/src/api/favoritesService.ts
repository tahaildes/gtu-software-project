import api from "./axios";

export interface FavoriteItem {
  id: number;
  favoriteId: number;
  productId: number;
  productTitle: string;
  productImageUrl: string | null;
  price: number | null;
  isFree: boolean;
  sellerName: string;
  sellerAvatarUrl: string | null;
  createdAt: string;
}

export interface FavoritesResponse {
  content: FavoriteItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface FavoritesParams {
  pageNo?: number;
  pageSize?: number;
}

export const getMyFavorites = async (
  params: FavoritesParams = {}
): Promise<FavoritesResponse> => {
  const queryParams = new URLSearchParams();

  if (params.pageNo !== undefined) {
    queryParams.append("pageNo", params.pageNo.toString());
  }
  if (params.pageSize !== undefined) {
    queryParams.append("pageSize", params.pageSize.toString());
  }

  const response = await api.get(
    `/favorites/my-favorites?${queryParams.toString()}`
  );
  return response.data;
};

export const removeFavorite = async (favoriteId: number): Promise<void> => {
  const token =
    localStorage.getItem("auth_token") ?? sessionStorage.getItem("auth_token");
  await api.delete(`/favorites/delete?id=${favoriteId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
};

export const createFavorite = async (productId: number): Promise<void> => {
  const token =
    localStorage.getItem("auth_token") ?? sessionStorage.getItem("auth_token");
  await api.post(
    "/favorites/create",
    { productId },
    { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
  );
};

export const findFavoriteByUserAndProduct = async (
  userId: number,
  productId: number
) => {
  const payload = {
    pageNo: 0,
    pageSize: 1,
    "favoriteUserId.eq": userId,
    "productId.eq": productId,
  };
  const res = await api.post("/favorites/search", payload);
  const content = res?.data?.content ?? [];
  return Array.isArray(content) && content.length > 0 ? content[0] : null;
};
