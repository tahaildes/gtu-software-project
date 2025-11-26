package com.campuslink.backend.auction.create.checker;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AuctionCreateCheckers {

    private final AuctionRepository auctionRepository;

    // CONSTRAINT chk_extension_count CHECK (((extension_count >= 0) AND (extension_count <= 3)))
    private static final int MAX_EXTENSION_COUNT = 3;

    // CONSTRAINT chk_bid_increment CHECK ((minimum_bid_increment > (0)::numeric))
    private static final BigDecimal MIN_INCREMENT_VALUE = new BigDecimal("0.00");


    /**
     * DDL'deki UNIQUE (product_id) kısıtlamasını kontrol eder.
     * Aynı ürüne ait başka bir açık artırma kaydının veritabanında var olup olmadığını kontrol eder.
     * * @param productId Kontrol edilecek ürün kimliği
     *
     * @throws BusinessException Aynı ürüne ait bir açık artırma zaten varsa fırlatılır.
     */
    public void checkProductIdUniqueness(Long productId) {
        // DDL: CONSTRAINT t_auctions_product_id_key UNIQUE (product_id)
        if (auctionRepository.findByProductId(productId).isPresent()) {
            throw new BusinessException("Bu ürüne ait bir açık artırma zaten mevcuttur. Her ürün sadece bir kez açık artırmaya çıkarılabilir.");
        }
    }

    /**
     * Yeni bir açık artırma oluşturulurken DDL CHECK kısıtlamalarını kontrol eder.
     * * @param dto AuctionCreateRequestDTO nesnesi
     *
     * @throws BusinessException Kural ihlali durumunda fırlatılır.
     */
    public void checkOnCreate(AuctionCreateRequestDTO dto) {

        // DDL: CONSTRAINT chk_auction_times CHECK ((end_time > start_time))
        if (!dto.endTime().isAfter(dto.startTime())) {
            throw new BusinessException("Açık artırma bitiş zamanı, başlangıç zamanından sonra olmalıdır.");
        }

        // DDL: CONSTRAINT chk_bid_increment CHECK ((minimum_bid_increment > (0)::numeric))
        if (dto.minimumBidIncrement().compareTo(MIN_INCREMENT_VALUE) <= 0) {
            // Not: Bu kontrol @DecimalMin ile DTO seviyesinde zaten yapılmalı, burada yedeklenmiştir.
            throw new BusinessException("Minimum teklif artışı sıfırdan büyük olmalıdır.");
        }

        // DDL: CONSTRAINT chk_auction_prices CHECK ((current_price >= starting_price))
        // Bu kural, oluşturma anında (create) currentPrice = startingPrice olduğu için
        // AuctionCreateActions'da (Entity oluşturulurken) sağlanmış olmalıdır.
    }

    /**
     * Açık artırma güncellenirken veya yeni teklif geldiğinde mantıksal kuralları kontrol eder.
     * * @param auction Güncellenecek mevcut Auction Entity'si
     *
     * @throws BusinessException Kural ihlali durumunda fırlatılır.
     */
    public void checkOnUpdate(Auction auction) {

        // Kural: Açık artırma aktif olmalıdır.
        if (auction.getStatus() != AuctionStatus.ACTIVE) {
            throw new BusinessException("İşlem yapılamaz. Açık artırma aktif durumda değil.");
        }

        // Kural: end_time'ın geçmiş olmaması gerekir.
        if (auction.getEndTime().isBefore(LocalDateTime.now())) {
            throw new BusinessException("İşlem yapılamaz. Açık artırmanın süresi dolmuştur.");
        }
    }

    /**
     * Bir uzatma işlemi yapılmadan önce extension_count kısıtlamasını kontrol eder.
     * * @param currentExtensionCount Mevcut uzatma sayısı
     *
     * @throws BusinessException Kural ihlali durumunda fırlatılır.
     */
    public void checkExtensionLimit(int currentExtensionCount) {
        // DDL: CONSTRAINT chk_extension_count CHECK (((extension_count >= 0) AND (extension_count <= 3)))
        if (currentExtensionCount >= MAX_EXTENSION_COUNT) {
            throw new BusinessException(
                    String.format("Açık artırma maksimum uzatma sayısına (%d) ulaşmıştır.", MAX_EXTENSION_COUNT)
            );
        }
    }

    /**
     * Yeni bir teklif (bid) yapılmadan önce fiyat kurallarını kontrol eder.
     * * @param newBidAmount Yeni teklif miktarı
     *
     * @param currentPrice        Mevcut en yüksek fiyat
     * @param minimumBidIncrement Minimum teklif artış miktarı
     * @throws BusinessException Kural ihlali durumunda fırlatılır.
     */
    public void checkNewBid(BigDecimal newBidAmount, BigDecimal currentPrice, BigDecimal minimumBidIncrement) {

        // Kural 1: Yeni teklif, mevcut fiyattan yüksek olmalıdır.
        // DDL: CONSTRAINT chk_auction_prices CHECK ((current_price >= starting_price))
        // Bu kural, teklif verildiğinde currentPrice'ın her zaman yükselmesini gerektirir.
        if (newBidAmount.compareTo(currentPrice) <= 0) {
            throw new BusinessException("Yeni teklif, mevcut fiyattan daha yüksek olmalıdır.");
        }

        // Kural 2: Yeni teklif, minimum artış miktarını karşılamalıdır.
        BigDecimal requiredMinBid = currentPrice.add(minimumBidIncrement);

        if (newBidAmount.compareTo(requiredMinBid) < 0) {
            throw new BusinessException(
                    String.format("Yeni teklif, en az %.2f olmalıdır (Mevcut Fiyat + Minimum Artış: %.2f).", requiredMinBid, minimumBidIncrement)
            );
        }
    }
}