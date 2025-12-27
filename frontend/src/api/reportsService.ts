import api from "./axios";

export interface ReportView {
  reportId: number;
  reportReason: string;
  reportDescription: string;
  isActive: boolean;
  adminNotes?: string;
  reviewedAt?: string;
  createdAt: string;

  // Reporter
  reporterUserId: number;
  reporterFirstName: string;
  reporterLastName: string;
  reporterEmail: string;
  reporterDepartment: string;
  reporterClassLevel: string;
  reporterProfilePhotoUrl?: string;

  // Reported product
  reportedProductId?: number;
  reportedProductTitle?: string;
  reportedProductDescription?: string;
  reportedProductPrice?: number;
  reportedProductIsFree?: boolean;
  reportedProductIsNegotiable?: boolean;
  reportedProductCondition?: string;
  reportedProductStatus?: string;
  reportedProductViewCount?: number;
  reportedProductFavoriteCount?: number;
  reportedProductMeetingLocation?: string;
  reportedProductDeliveryMethod?: string;
  reportedProductIsSold?: boolean;
  reportedProductSoldAt?: string;
  reportedProductCreatedAt?: string;
  reportedProductUpdatedAt?: string;

  // Reported product seller
  reportedProductSellerUserId?: number;
  reportedProductSellerFirstName?: string;
  reportedProductSellerLastName?: string;
  reportedProductSellerEmail?: string;
  reportedProductSellerDepartment?: string;
  reportedProductSellerClassLevel?: string;
  reportedProductSellerProfilePhotoUrl?: string;

  // Reported user
  reportedUserId?: number;
  reportedUserFirstName?: string;
  reportedUserLastName?: string;
  reportedUserEmail?: string;
  reportedUserDepartment?: string;
  reportedUserClassLevel?: string;
  reportedUserProfilePhotoUrl?: string;

  // Reviewer
  reviewedByUserId?: number;
  reviewedByFirstName?: string;
  reviewedByLastName?: string;
  reviewedByEmail?: string;
  reviewedByDepartment?: string;
  reviewedByClassLevel?: string;
  reviewedByProfilePhotoUrl?: string;
}

export interface SearchResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export async function searchReports(
  filters: Record<string, unknown>
): Promise<SearchResponse<ReportView>> {
  try {
    const response = await api.post("/reports/search", filters);
    return response.data;
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Failed to fetch reports. Please try again.";
    throw new Error(errorMessage);
  }
}

export async function deleteReport(
  reportId: number,
  reviewerUserId: number,
  adminNotes: string
): Promise<any> {
  try {
    const response = await api.delete("/reports/delete", {
      params: {
        id: reportId,
        reviewerUserId: reviewerUserId,
        adminNotes: adminNotes,
      },
    });
    return response.data;
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Failed to delete report. Please try again.";
    throw new Error(errorMessage);
  }
}
