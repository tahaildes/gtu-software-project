package com.campuslink.backend.auction.create.checker;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AuctionCreateCheckers {

    private final AuctionRepository auctionRepository;

    // Sabit değerler
    private static final BigDecimal MIN_STARTING_PRICE = new BigDecimal("0.01");
    private static final BigDecimal MAX_STARTING_PRICE = new BigDecimal("1000000.00");

    private static final long MIN_AUCTION_DAYS = 1;
    private static final long MAX_AUCTION_DAYS = 7;

    public void check(final AuctionCreateRequestDTO dto, final Product product) {
        checkProductIdUniqueness(product);
        checkEndTimeAfterStartTime(dto.startTime(), dto.endTime());
        checkAuctionDuration(dto.startTime(), dto.endTime());
    }

    public void checkProductIdUniqueness(Product product) {
        if (auctionRepository.existsByProduct(product)) {
            throw new BusinessException("Bu ürüne ait bir açık artırma zaten mevcuttur. Her ürün sadece bir kez açık artırmaya çıkarılabilir.");
        }
    }

    private void checkEndTimeAfterStartTime(LocalDateTime startTime, LocalDateTime endTime) {
        if (!endTime.isAfter(startTime)) {
            throw new BusinessException("Açık artırma bitiş zamanı, başlangıç zamanından sonra olmalıdır.");
        }
    }

    private void checkAuctionDuration(LocalDateTime startTime, LocalDateTime endTime) {
        Duration duration = Duration.between(startTime, endTime);
        long days = duration.toDays();

        // Minimum süre kontrolü (1 gün)
        if (days < MIN_AUCTION_DAYS) {
            throw new BusinessException(
                    String.format("Açık artırma süresi en az %d gün olmalıdır.", MIN_AUCTION_DAYS)
            );
        }

        // Maksimum süre kontrolü (7 gün)
        if (days > MAX_AUCTION_DAYS) {
            throw new BusinessException(
                    String.format("Açık artırma süresi en fazla %d gün olabilir.", MAX_AUCTION_DAYS)
            );
        }
    }
}
