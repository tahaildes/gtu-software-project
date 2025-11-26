package com.campuslink.backend.auction.repository;

import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuctionRepository extends JpaRepository<Auction, Long> {

    Optional<Auction> findByProductId(Long productId);

    List<Auction> findByStatus(AuctionStatus status);

    // Süresi dolan ve aktif olanları bulur (Eski Metot)
    List<Auction> findByEndTimeBeforeAndStatus(LocalDateTime endTime, AuctionStatus status);

    // --- Yeni Eklenen Sorgular ---

    // Bitiş zamanına göre artan sırada (en yakın biten başta) aktif açık artırmaları listeler.
    List<Auction> findByStatusOrderByEndTimeAsc(AuctionStatus status);

    // Belirli bir kullanıcının kazandığı tüm açık artırmaları bulur.
    List<Auction> findByWinnerUserId(Long winnerUserId);

    // Belirli bir kullanıcının kazandığı ve durumu bitmiş olan açık artırmaları bulur.
    List<Auction> findByWinnerUserIdAndStatus(Long winnerUserId, AuctionStatus status);

    // Mevcut fiyatı belirli bir aralıkta olan açık artırmaları bulur.
    List<Auction> findByCurrentPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
}