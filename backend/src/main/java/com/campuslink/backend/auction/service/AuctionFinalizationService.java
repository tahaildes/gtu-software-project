package com.campuslink.backend.auction.service;

import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.bids.repository.AuctionBidRepository;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuctionFinalizationService {

    private final AuctionRepository auctionRepository;
    private final AuctionBidRepository auctionBidRepository;
    private final ProductRepository productRepository;
    private final AuctionNotificationService notificationService;

    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void finalizeExpiredAuctions() {
        LocalDateTime now = LocalDateTime.now();
        List<Auction> expiredAuctions = auctionRepository.findByStatusAndEndTimeBefore(AuctionStatus.ACTIVE, now);

        if (expiredAuctions.isEmpty()) {
            return;
        }

        for (Auction auction : expiredAuctions) {
            try {
                finalizeAuction(auction, now);
            } catch (Exception ex) {
                log.error("Failed to finalize auction {}", auction.getId(), ex);
            }
        }
    }

    private void finalizeAuction(Auction auction, LocalDateTime soldAt) {
        Optional<AuctionBid> winningBidOptional = auctionBidRepository.findByAuction_IdAndIsWinningOrderByBidAmountDescCreatedAtAsc(auction.getId(), true);

        if (winningBidOptional.isEmpty()) {
            auction.setStatus(AuctionStatus.CANCELLED);
            auction.setWinnerUser(null);
            auctionRepository.save(auction);
            return;
        }

        AuctionBid winningBid = winningBidOptional.get();

        auction.setStatus(AuctionStatus.ENDED);
        auction.setWinnerUser(winningBid.getUser());
        auction.setCurrentPrice(winningBid.getBidAmount());
        auctionRepository.save(auction);

        Product product = auction.getProduct();
        product.setStatus(ProductStatus.SOLD);
        product.setIsSold(true);
        product.setSoldAt(soldAt);
        product.setBuyer(winningBid.getUser());
        productRepository.save(product);

        notificationService.notifyWinner(auction, winningBid);

    }
}
