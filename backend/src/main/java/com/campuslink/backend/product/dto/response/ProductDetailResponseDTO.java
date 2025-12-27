package com.campuslink.backend.product.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDetailResponseDTO {

    private Long id;

    // Foreign keys
    private Long userId;
    private Long categoryId;
    private Long subcategoryId;
    private Long buyerId;

    // Product fields
    private String title;
    private String description;
    private BigDecimal price;
    private Boolean isFree;
    private Boolean isNegotiable;
    private ProductCondition conditionStatus;
    private ProductStatus status;
    private Integer viewCount;
    private Integer favoriteCount;
    private String meetingLocation;
    private String deliveryMethod;
    private Boolean isSold;
    private LocalDateTime soldAt;

    // Timestamps
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Seller info
    private String sellerFirstName;
    private String sellerLastName;
    private String sellerProfilePhotoUrl;

    // Buyer info
    private String buyerFirstName;
    private String buyerLastName;

    // Category info
    private String categoryName;
    private String subcategoryName;

    // Images - ALL images (not just main)
    private List<ProductImageDTO> images;

    // Auction/Donation end times
    private LocalDateTime auctionEndTime;
    private LocalDateTime donationEndTime;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProductImageDTO {

        private Long id;
        private String url;
        private Boolean isMain;
        private Integer orderIndex;
    }
}
