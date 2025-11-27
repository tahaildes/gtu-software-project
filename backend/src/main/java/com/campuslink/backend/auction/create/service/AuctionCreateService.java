package com.campuslink.backend.auction.create.service;

import com.campuslink.backend.auction.create.action.AuctionCreateActions;
import com.campuslink.backend.auction.create.checker.AuctionCreateCheckers;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class AuctionCreateService {

    // Bağımlılıklar: Checker ve Actions sınıfları enjekte edilir.
    private final AuctionCreateCheckers checkers;
    private final AuctionCreateActions actions;

    // Açık artırma ID'sini dönmek için Auction Entity'sini kullanacağız
    // RestResponse<Long> dönmek daha yaygın bir yaklaşımdır.

    /**
     * Yeni açık artırma oluşturma işlemi.
     * Checker ile iş kuralları (zaman, artış) ve benzersizlik (product_id) doğrulanır.
     * Action aracılığıyla veritabanına kaydedilir.
     * İşlem sonucunu (oluşturulan Auction ID'si ile birlikte) RestResponse olarak döner.
     * * @param dto Açık artırma oluşturma isteği verileri.
     *
     * @return Oluşturulan açık artırmanın ID'si ve başarı mesajı.
     */
    @Transactional
    public RestResponse<Long> createAuction(AuctionCreateRequestDTO dto) {

        // 1. Ürün Benzersizliği Kontrolü (DDL: UNIQUE (product_id))
        // Bu, aynı anda aynı ürün için iki açık artırma olmasını engeller.
        checkers.checkProductIdUniqueness(dto.productId());

        // 2. İş Kuralı Kontrolleri (DDL: chk_auction_times, chk_bid_increment)
        // Başlangıç/Bitiş zamanı ve minimum artış miktarı gibi kuralları kontrol eder.
        checkers.checkOnCreate(dto);

        // 3. Entity Oluşturma ve Kayıt İşlemi
        // CurrentPrice, Status, Count gibi varsayılan değerler burada ayarlanır.
        Auction auction = actions.create(dto);

        // 4. Başarı Yanıtı
        return RestResponse.success(auction.getId(), "Açık artırma başarıyla başlatıldı.");
    }
}