package com.campuslink.backend.auction.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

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

        // starting_price (numeric(10, 2) NOT NULL)
        // chk_auction_prices: current_price >= starting_price (Başlangıçta current_price = starting_price olmalıdır)
        @NotNull(message = "Başlangıç fiyatı boş olamaz.")
        @DecimalMin(value = "0.01", inclusive = true, message = "Başlangıç fiyatı sıfırdan büyük olmalıdır.")
        BigDecimal startingPrice,

        // minimum_bid_increment (numeric(10, 2) NOT NULL)
        // chk_bid_increment: minimum_bid_increment > 0
        @NotNull(message = "Minimum teklif artışı boş olamaz.")
        @DecimalMin(value = "0.01", inclusive = true, message = "Minimum teklif artışı sıfırdan büyük olmalıdır.")
        BigDecimal minimumBidIncrement,

        // start_time (timestamp NOT NULL)
        @NotNull(message = "Başlangıç zamanı boş olamaz.")
        LocalDateTime startTime,

        // end_time (timestamp NOT NULL)
        // chk_auction_times: end_time > start_time
        @NotNull(message = "Bitiş zamanı boş olamaz.")
        @Future(message = "Bitiş zamanı gelecekte bir tarih olmalıdır.")
        LocalDateTime endTime
) {
}