package com.campuslink.backend.donationauction.bids.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DonationAuctionBidCreateRequestDTO(

        @NotNull(message = "Bağış açık artırma kimliği boş olamaz.") @Positive(message = "Bağış açık artırma kimliği pozitif bir sayı olmalıdır.") Long donationAuctionId,

        @NotNull(message = "Kullanıcı kimliği boş olamaz.") @Positive(message = "Kullanıcı kimliği pozitif olmalıdır.") Long userId,

        @NotNull(message = "Teklif puanı boş olamaz.") @Positive(message = "Teklif puanı pozitif olmalıdır.") Integer bidPoints) {
}
