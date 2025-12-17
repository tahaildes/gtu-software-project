package com.campuslink.backend.product.update.checker;

import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@AllArgsConstructor
public class ProductUpdateCheckers {

    private final AuctionRepository auctionRepository;

    public void check(Product product, ProductUpdateRequestDTO dto) {

        if (Boolean.TRUE.equals(product.getIsSold())) {
            throw new BusinessException("Satılmış bir ürün güncellenemez.");
        }

        // Check if listing type is changing from auction
        boolean isCurrentlyAuction = Boolean.TRUE.equals(product.getIsNegotiable())
                && !Boolean.TRUE.equals(product.getIsFree());
        boolean isChangingFromAuction = isCurrentlyAuction && !dto.isAuction();

        if (isChangingFromAuction) {
            // Check if there's an active auction with bids
            Optional<Auction> activeAuction = auctionRepository.findByProductAndStatus(product, AuctionStatus.ACTIVE);
            if (activeAuction.isPresent() && activeAuction.get().getTotalBidCount() > 0) {
                throw new BusinessException("Aktif teklifi olan bir açık artırma ürününün türü değiştirilemez.");
            }
        }

        // TODO: Donation servisi yazıldığında, aktif teklifi olan donation kontrolü
        // eklenecek
    }
}
