// src/types/ProductDto.ts
export type UserLiteDto = {
  id?: number;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  profilePhotoUrl?: string | null;
};

export type CategoryLiteDto = {
  id?: number;
  name?: string | null;
  code?: string | null;
};

export type SubcategoryLiteDto = {
  id?: number;
  name?: string | null;
  code?: string | null;
};

export type ImageDto = {
  id?: number;
  url?: string;
  alt?: string | null;
  order?: number | null;
  isMain?: boolean | null;
  orderIndex?: number | null;
};

export type ProductCreateRequestDTO = {
  userId: number; // @NotNull Long userId
  categoryId: number; // @NotNull Long categoryId
  subcategoryId: number; // @NotNull Long subcategoryId

  title: string; // @NotBlank, max 100
  description: string; // @NotBlank

  // Java tarafı BigDecimal, frontend'de number veya string gönderebilirsin.
  price: number | string;

  isFree: boolean; // @NotNull
  isNegotiable: boolean; // @NotNull

  // Listing type info (backend may use this to branch behaviour)
  listingType?: "SALE" | "AUCTION" | "DONATION";

  // Auction-specific fields
  auctionStartingPrice?: number | string | null;
  auctionDurationDays?: number | null;

  // Donation-specific fields
  donationStartingPoints?: number | string | null;
  donationDurationDays?: number | null;

  // ProductCondition enum (backend'de enum isimleri neyse onu gönder)
  productCondition: string;

  // imageUrls: en az 1, en fazla 5 URL (backend validasyonu mevcut)
  imageUrls: string[];

  meetingLocation?: string | null; // max 200
  deliveryMethod?: string | null; // max 50

  // opsiyonel ek alanlar
  [key: string]: any;
};

export type ProductDto = {
  id: number;
  user?: UserLiteDto | null;
  buyer?: UserLiteDto | null;
  category?: CategoryLiteDto | null;
  subCategory?: SubcategoryLiteDto | null;
  title?: string | null;
  description?: string | null;
  price?: number | string | null;
  isFree?: boolean | null;
  isNegotiable?: boolean | null;
  conditionStatus?: string | null; // enum string
  status?: string | null; // enum string
  viewCount?: number | null;
  favoriteCount?: number | null;
  meetingLocation?: string | null;
  deliveryMethod?: string | null;
  isSold?: boolean | null;
  soldAt?: string | null; // ISO string
  createdAt?: string | null;
  updatedAt?: string | null;
  sellerProfilePhotoUrl?: string | null; // Seller's profile photo URL
  images?: ImageDto[] | null;
  auctionEndTime?: string | null; // ISO timestamp for auction end time
  donationEndTime?: string | null; // ISO timestamp for donation end time
  // any other dynamic fields from backend (index signature)
  [key: string]: any;
};
