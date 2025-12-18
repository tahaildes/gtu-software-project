export interface User {
  userId?: number;
  email?: string | null;
  fullName?: string | null;
  department?: string | null;
  role?: string | null;
  memberSince?: number;
  profilePhotoUrl?: string | null;
  donationPoints?: number | null;
  reservedPoints?: number | null;
}
