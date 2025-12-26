import api from './axios';

export interface UserProfileResponse {
  id: number;
  email: string;
  fullName: string;
  department?: string;
  classLevel?: string;
  phoneNumber?: string;
  profilePhotoUrl?: string;
  about?: string;
  donationPoints?: number;
  reservedPoints?: number;
  createdAt?: string;
}


export interface UpdateProfileRequest {
  id: number;
  firstName: string;
  lastName: string;
  department: string;
  classLevel?: string;
  phoneNumber?: string;
  about?: string;
  // Note: profilePhotoUrl is handled by updateProfilePhoto endpoint
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/**
 * Mevcut kullanıcının profil bilgilerini getirir (hassas veriler dahil)
 */
export async function getMe(): Promise<UserProfileResponse> {
  const res = await api.get('/users/me');
  return res.data;
}

/**
 * Updates user profile information (name, department, etc.)
 * Does NOT handle profile photo - use updateProfilePhoto for that
 */
export async function updateProfile(data: UpdateProfileRequest): Promise<void> {
  await api.put('/users/update', data);
}

/**
 * Updates user profile photo
 * @param userId User ID
 * @param photoUrl New photo URL (empty string to remove photo)
 */
export async function updateProfilePhoto(userId: number, photoUrl: string): Promise<void> {
  await api.put('/users/updateProfilePicture', null, {
    params: { userId, photoUrl }
  });
}

export async function deleteAccount(userId: number): Promise<void> {
  await api.delete('/users/delete', {
    params: { id: userId }
  });
}

// Admin user interface - matches backend User entity
export interface AdminUserResponse {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  department?: string;
  classLevel?: string;
  phoneNumber?: string;
  profilePhotoUrl?: string;
  about?: string;
  donationPoints: number;
  reservedPoints?: number;
  isActive: boolean;
  createdAt: string;
  role?: 'ADMIN' | 'USER';
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface UserSearchFilters {
  pageNo?: number;
  pageSize?: number;
  sort?: string;
  'firstName.ilike'?: string;
  'lastName.ilike'?: string;
  'email.ilike'?: string;
  'department.ilike'?: string;
  'isActive.bool'?: boolean;
}

/**
 * Search users with filters (Admin only)
 */
export async function searchUsers(filters: UserSearchFilters = {}): Promise<PageResponse<AdminUserResponse>> {
  const res = await api.post('/users/search', {
    pageNo: filters.pageNo ?? 0,
    pageSize: filters.pageSize ?? 20,
    ...filters
  });
  return res.data;
}

/**
 * Update user status (activate/deactivate)
 * Requires all mandatory fields for the update DTO
 */
export async function updateUserStatus(
  userId: number,
  firstName: string,
  lastName: string,
  department: string,
  isActive: boolean
): Promise<void> {
  await api.put('/users/update', {
    id: userId,
    firstName,
    lastName,
    department,
    isActive
  });
}

// Ban duration enum - matches backend BanDuration enum
export type BanDuration = 'ONE_DAY' | 'ONE_WEEK' | 'ONE_MONTH' | 'PERMANENT';

export interface BanUserRequest {
  userId: number;
  reason: string;
  duration: BanDuration;
}

/**
 * Ban a user (Admin only)
 * Calls /api/user-bans/ban endpoint
 */
export async function banUser(request: BanUserRequest): Promise<void> {
  await api.post('/user-bans/ban', request);
}

/**
 * Unban a user by ban ID (Admin only)
 */
export async function unbanUser(banId: number): Promise<void> {
  await api.delete('/user-bans/unban', {
    params: { banId }
  });
}

/**
 * Check if a user is banned (Admin only)
 */
export async function checkUserBanStatus(userId: number): Promise<{ userId: number; isBanned: boolean }> {
  const res = await api.get(`/user-bans/check/${userId}`);
  return res.data;
}
