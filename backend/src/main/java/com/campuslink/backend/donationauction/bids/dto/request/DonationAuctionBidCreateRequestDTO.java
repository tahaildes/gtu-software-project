package com.campuslink.backend.donationauction.bids.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DonationAuctionBidCreateRequestDTO(

                @NotNull(message = "Donation auction ID cannot be empty.") @Positive(message = "Donation auction ID must be a positive number.") Long donationAuctionId,

                @NotNull(message = "User ID cannot be empty.") @Positive(message = "User ID must be positive.") Long userId,

                @NotNull(message = "Bid points cannot be empty.") @Positive(message = "Bid points must be positive.") Integer bidPoints) {
}
