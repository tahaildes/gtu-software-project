import api from "./axios";

export interface ListingItem {
  id: number;
  userId: number;
  categoryId: number;
  subcategoryId: number;
  title: string;
  description: string;
  price: number | null;
  isFree: boolean;
  isNegotiable: boolean;
  conditionStatus: string;
  status: string;
  viewCount: number;
  favoriteCount: number;
  meetingLocation: string | null;
  deliveryMethod: string | null;
  isSold: boolean;
  soldAt: string | null;
  buyerId: number | null;
  createdAt: string;
  updatedAt: string;
  sellerFirstName: string;
  sellerLastName: string;
  buyerFirstName: string | null;
  buyerLastName: string | null;
  categoryName: string;
  subcategoryName: string;
  mainImageUrl: string | null;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

interface GetMyListingsParams {
  pageNo?: number;
  pageSize?: number;
}

export async function getMyListings(
  params: GetMyListingsParams = {}
): Promise<PagedResponse<ListingItem>> {
  const { pageNo = 0, pageSize = 20 } = params;
  const response = await api.get<PagedResponse<ListingItem>>(
    "/products/my-listings",
    {
      params: { pageNo, pageSize },
    }
  );
  return response.data;
}

export async function deleteListing(productId: number): Promise<void> {
  await api.delete("/products", {
    params: { productId },
  });
}

export async function markAsSold(
  productId: number,
  buyerEmail: string
): Promise<void> {
  await api.put(`/products/${productId}/mark-sold`, { buyerEmail });
}

export async function updateListing(productId: number, dto: any): Promise<any> {
  const response = await api.put("/products/update", { ...dto, id: productId });
  return response.data;
}
