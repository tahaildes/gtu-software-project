package com.campuslink.backend.auction.create.action;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class AuctionCreateActions {

    private final AuctionRepository auctionRepository;

    /**
     * DTO'dan Auction entity oluşturur, repoya kaydeder ve kaydedilen entity'yi döner.
     *
     * @param dto Açık artırma oluşturma isteği verileri.
     * @return Kaydedilen Auction entity'si.
     */
    public Auction create(AuctionCreateRequestDTO dto) {

        // Yeni bir açık artırma oluşturulurken:
        // 1. currentPrice, startingPrice ile aynı olmalıdır.
        // 2. status varsayılan olarak ACTIVE olmalıdır.
        // 3. extensionCount ve totalBidCount varsayılan olarak 0 olmalıdır.

        // DTO'dan Auction Entity'si oluşturuluyor (Builder deseni kullanılarak)
        Auction auction = Auction.builder()
                .productId(dto.productId())
                .startingPrice(dto.startingPrice())
                // Yeni açık artırmada, mevcut fiyat başlangıç fiyatına eşittir.
                .currentPrice(dto.startingPrice())
                .minimumBidIncrement(dto.minimumBidIncrement())
                .startTime(dto.startTime())
                .endTime(dto.endTime())
                // Varsayılan değerler
                .extensionCount(0)
                .status(AuctionStatus.ACTIVE)
                .totalBidCount(0)
                // winnerUserId boş (NULL) kalır, çünkü henüz bir kazanan belirlenmemiştir.
                // created_at ve updated_at @CreationTimestamp/@UpdateTimestamp ile yönetilir.
                .build();

        return auctionRepository.save(auction);
    }
}