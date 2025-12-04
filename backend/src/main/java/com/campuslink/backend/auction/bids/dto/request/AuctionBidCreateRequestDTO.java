package com.campuslink.backend.auction.bids.dto.request;


import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record AuctionBidCreateRequestDTO(

        @NotNull(message = "Açık artırma kimliği boş olamaz.")
        @Positive(message = "Açık artırma kimliği pozitif bir sayı olmalıdır.")
        Long auctionId,

        @NotNull(message = "Kullanıcı kimliği boş olamaz.")
        @Positive(message = "Kullanıcı kimliği pozitif olmalıdır.")
        Long userId,
        
        @NotNull(message = "Teklif miktarı boş olamaz.")
        @DecimalMin(value = "0.01", message = "Teklif miktarı sıfırdan büyük olmalıdır.")
        BigDecimal bidAmount
) {
}