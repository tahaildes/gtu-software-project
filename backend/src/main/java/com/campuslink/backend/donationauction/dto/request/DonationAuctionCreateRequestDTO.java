package com.campuslink.backend.donationauction.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DonationAuctionCreateRequestDTO(

                @NotNull(message = "Product ID cannot be empty.") @Positive(message = "Product ID must be a positive number.") Long productId,

                @NotNull(message = "Starting points cannot be empty.") @Positive(message = "Starting points must be positive.") Integer startingPoints,

                @NotNull(message = "Minimum bid increment cannot be empty.") @Positive(message = "Minimum bid increment must be positive.") Integer minimumBidIncrement,

                @NotNull(message = "Duration cannot be empty.") @Min(value = 1, message = "Donation auction duration must be at least 1 day.") Integer durationDays) {
}
