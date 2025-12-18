package com.campuslink.backend.donationauction.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DonationAuctionCreateRequestDTO(

        @NotNull(message = "Ürün kimliği boş olamaz.") @Positive(message = "Ürün kimliği pozitif bir sayı olmalıdır.") Long productId,

        @NotNull(message = "Başlangıç puanı boş olamaz.") @Positive(message = "Başlangıç puanı pozitif olmalıdır.") Integer startingPoints,

        @NotNull(message = "Minimum artış miktarı boş olamaz.") @Positive(message = "Minimum artış miktarı pozitif olmalıdır.") Integer minimumBidIncrement,

        @NotNull(message = "Süre boş olamaz.") @Min(value = 1, message = "Bağış açık artırma süresi en az 1 gün olmalıdır.") Integer durationDays) {
}
