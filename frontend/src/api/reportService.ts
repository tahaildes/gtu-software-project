import api from "./axios";

export interface ReportListingRequest {
  reporterUserId: number;
  reportedProductId: number;
  reportedUserId?: number;
  reason: string;
  description?: string;
}

export async function reportListing(data: ReportListingRequest): Promise<any> {
  try {
    const response = await api.post("/reports/create", data);
    return response.data;
  } catch (error: any) {
    // Try to extract detailed error message from backend
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.response?.data?.errors?.[0]?.defaultMessage ||
      error.message ||
      "Failed to submit report. Please try again.";

    throw new Error(errorMessage);
  }
}
