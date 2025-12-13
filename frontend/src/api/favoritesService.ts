import api from './axios';

export interface FavoriteItem {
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

export const getMyFavorites = async (params: FavoritesParams = {}): Promise<FavoritesResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params.pageNo !== undefined) {
    queryParams.append('pageNo', params.pageNo.toString());
  }
  if (params.pageSize !== undefined) {
    queryParams.append('pageSize', params.pageSize.toString());
  }

  const response = await api.get(`/favorites/my-favorites?${queryParams.toString()}`);
  return response.data;
};

export const removeFavorite = async (favoriteId: number): Promise<void> => {
  await api.delete(`/favorites/delete?id=${favoriteId}`);
};
