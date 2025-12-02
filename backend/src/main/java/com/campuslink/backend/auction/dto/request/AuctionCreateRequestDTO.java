package com.campuslink.backend.auction.dto.request;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * T_Auctions tablosu için bir açık artırma oluşturma isteği (Request) DTO'su.
 * Otomatik yönetilen alanlar (id, status, winner, counts, timestamps) hariç tutulmuştur.
 */

public record AuctionCreateRequestDTO(
        
        @NotNull(message = "Ürün kimliği boş olamaz.")
        @Positive(message = "Ürün kimliği pozitif bir sayı olmalıdır.")
        Long productId,

        @NotNull(message = "Başlangıç fiyatı boş olamaz.")
        @DecimalMin(value = "0.01", message = "Başlangıç fiyatı sıfırdan büyük olmalıdır.")
        @DecimalMax(value = "1000000.00", message = "Başlangıç fiyatı 1000000'dan küçük olmalıdır.")
        BigDecimal startingPrice,

        @NotNull(message = "Minimum teklif artışı boş olamaz.")
        @DecimalMin(value = "0.01", message = "Minimum teklif artışı sıfırdan büyük olmalıdır.")
        BigDecimal minimumBidIncrement,

        @FutureOrPresent
        @NotNull(message = "Başlangıç zamanı boş olamaz.")
        LocalDateTime startTime,

        @NotNull(message = "Bitiş zamanı boş olamaz.")
        @Future(message = "Bitiş zamanı gelecekte bir tarih olmalıdır.")
        LocalDateTime endTime
) {
}