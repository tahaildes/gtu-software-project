package com.campuslink.backend.product.dto.request;

import com.campuslink.backend.product.enums.ProductCondition;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record ProductUpdateRequestDTO(

        @NotNull Long id,

        @NotNull Long userId,

        @NotNull(message = "Category is required.") Long categoryId,

        @NotNull(message = "Subcategory is required.") Long subcategoryId,

        @NotBlank(message = "Title cannot be empty.") @Size(max = 100, message = "Title must be at most 100 characters.") String title,

        String description,

        @NotNull @PositiveOrZero BigDecimal price,

        @NotNull(message = "Please specify whether the product is free or paid.") Boolean isFree,

        @NotNull(message = "Negotiability information is required.") Boolean isNegotiable,

        @NotNull(message = "Product condition must be selected.") ProductCondition productCondition,

        @Size(max = 200, message = "Meeting location must be at most 200 characters.") String meetingLocation,

        @Size(max = 50, message = "Delivery method must be at most 50 characters.") String deliveryMethod,

        @Size(max = 5, message = "You can upload up to 5 photos.") List<String> imageUrls,

        String listingType,

        @PositiveOrZero BigDecimal auctionStartingPrice,

        Integer auctionDurationDays,

        @PositiveOrZero BigDecimal auctionMinimumBidIncrement,

        @PositiveOrZero Integer donationStartingPoints,

        Integer donationDurationDays) {

    public boolean isAuction() {
        return "AUCTION".equalsIgnoreCase(listingType);
    }

    public boolean isDonation() {
        return "DONATION".equalsIgnoreCase(listingType);
    }

    public boolean isSale() {
        return listingType == null || "SALE".equalsIgnoreCase(listingType);
    }
}
