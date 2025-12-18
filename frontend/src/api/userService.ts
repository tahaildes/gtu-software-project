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
