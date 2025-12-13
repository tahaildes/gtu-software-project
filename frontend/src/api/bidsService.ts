import api from './axios';

export interface MyBid {
  bidId: number;
  bidAmount: number;
  isWinning: boolean;
  bidCreatedAt: string;
  auctionId: number;
  productId: number;
  startingPrice: number;
  currentPrice: number;
  endTime: string;
  auctionStatus: 'ACTIVE' | 'ENDED' | 'CANCELLED';
  productTitle: string;
  productImageUrl: string;
  userId: number;
  userEmail: string;
  userFirstName: string;
  userLastName: string;
  userDepartment: string;
}

export interface MyBidsResponse {
  content: MyBid[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface MyBidsParams {
  status?: string;
  pageNo?: number;
  pageSize?: number;
}

export const getMyBids = async (params: MyBidsParams = {}): Promise<MyBidsResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params.status && params.status !== 'All') {
    queryParams.append('status', params.status);
  }
  if (params.pageNo !== undefined) {
    queryParams.append('pageNo', params.pageNo.toString());
  }
  if (params.pageSize !== undefined) {
    queryParams.append('pageSize', params.pageSize.toString());
  }

  const response = await api.get(`/auction-bids/my-bids?${queryParams.toString()}`);
  return response.data;
};
