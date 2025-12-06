export interface User {
  userId?: number;
  email?: string | null;
  fullName?: string | null;
  role?: string | null;
  profilePhotoUrl?: string | null;
  donationPoints?: number | null;
}
