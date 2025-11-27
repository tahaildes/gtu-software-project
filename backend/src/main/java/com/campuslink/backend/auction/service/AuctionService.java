package com.campuslink.backend.auction.service;

import com.campuslink.backend.auction.create.service.AuctionCreateService;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Transactional // Servis katmanında genellikle Transactional annotasyonu kullanılır.
@Service
public class AuctionService {

    // Bağımlılık: Alt servis (Oluşturma mantığını taşıyan servis) enjekte edilir.
    private final AuctionCreateService auctionCreateService;

    /**
     * Yeni bir açık artırma başlatma işlemini yönetir.
     * Bu metod, ilgili alt servis (AuctionCreateService) çağrısı yaparak
     * iş mantığını ve veritabanı kaydını tetikler.
     *
     * @param dto Açık artırma oluşturma isteği verileri.
     * @return Oluşturulan açık artırmanın ID'si ve başarı mesajı.
     */
    public RestResponse<Long> create(AuctionCreateRequestDTO dto) {
        // Kontrol ve kayıt mantığını içeren alt servisi çağırıyoruz.
        return auctionCreateService.createAuction(dto);
    }

    // İleride buraya eklenebilecek diğer metodlar:

    // public RestResponse<AuctionDTO> getById(Long id) { ... }
    // public RestResponse<List<AuctionDTO>> getActiveAuctions() { ... }
    // public RestResponse<Void> placeBid(Long auctionId, BidRequestDTO dto) { ... }
}