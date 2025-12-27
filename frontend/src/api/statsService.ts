import api from './axios';

export interface AdminStatsResponse {
    totalListings: number;
    totalUsers: number;
    pendingComplaints: number;
    listingsChange: number;
    usersChange: number;
    complaintsChange: number;
}

/**
 * Fetches admin dashboard statistics including totals and weekly change percentages.
 */
export async function getAdminStats(): Promise<AdminStatsResponse> {
    const response = await api.get<AdminStatsResponse>('/api/admin/stats');
    return response.data;
}
