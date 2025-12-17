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
  createdAt?: string;
}

export interface UpdateProfileRequest {
  id: number;
  firstName: string;
  lastName: string;
  department: string;
  classLevel?: string;
  phoneNumber?: string;
  profilePhotoUrl?: string;
  about?: string;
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

export async function updateProfile(data: UpdateProfileRequest): Promise<void> {
  await api.put('/users/update', data);
}

export async function deleteAccount(userId: number): Promise<void> {
  await api.delete('/users/delete', {
    params: { id: userId }
  });
}
