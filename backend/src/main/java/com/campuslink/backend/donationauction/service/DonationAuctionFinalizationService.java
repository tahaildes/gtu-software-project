package com.campuslink.backend.donationauction.service;

import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.bids.repository.DonationAuctionBidRepository;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import com.campuslink.backend.donationauction.repository.DonationAuctionRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DonationAuctionFinalizationService {

        private final DonationAuctionRepository donationAuctionRepository;
        private final DonationAuctionBidRepository donationAuctionBidRepository;
        private final ProductRepository productRepository;
        private final UserRepository userRepository;
        private final DonationAuctionNotificationService notificationService;

        /**
         * Scheduled task to finalize expired donation auctions
         * Runs every minute (FOR TESTING - change to hourly in production: "0 0 * * *
         * *")
         */
        @Scheduled(cron = "0 * * * * *")
        @Transactional
        public void finalizeExpiredAuctions() {
                LocalDateTime now = LocalDateTime.now();
                List<DonationAuction> expiredAuctions = donationAuctionRepository.findByStatusAndEndTimeBefore(
                                DonationAuctionStatus.ACTIVE,
                                now);

                if (expiredAuctions.isEmpty()) {
                        log.info("No expired donation auctions to finalize at {}", now);
                        return;
                }

                log.info("Found {} expired donation auctions to finalize", expiredAuctions.size());

                for (DonationAuction auction : expiredAuctions) {
                        try {
                                finalizeAuction(auction, now);
                        } catch (Exception ex) {
                                log.error("Failed to finalize donation auction {}", auction.getId(), ex);
                        }
                }
        }

        /**
         * Finalize a donation auction with point transfers
         * 
         * <p>
         * Critical Point Transfer Logic:
         * 1. Find winning bid
         * 2. If no winning bid: mark auction as CANCELLED
         * 3. If winning bid exists:
         * - Winner: Deduct points from donationPoints, clear reservedPoints, log the
         * transaction
         * - Product Owner: Add points to donationPoints, log the transaction
         * - Product: Mark as SOLD, set buyer
         * - Auction: Update status to ENDED, set winner
         * - Losers: Clear reservedPoints (points return to available balance), log
         * transactions
         * - Send notifications to all parties
         */
        @Transactional
        public void finalizeAuction(DonationAuction auction, LocalDateTime soldAt) {
                log.info("Finalizing donation auction {} that ended at {}", auction.getId(), auction.getEndTime());

                // Find winning bid
                Optional<DonationAuctionBid> winningBidOptional = donationAuctionBidRepository
                                .findFirstByDonationAuction_IdAndIsWinningTrueOrderByBidPointsDescCreatedAtAsc(
                                                auction.getId());

                // No winning bid: cancel the auction
                if (winningBidOptional.isEmpty()) {
                        log.info("No winning bid for donation auction {}. Marking as CANCELLED", auction.getId());
                        auction.setStatus(DonationAuctionStatus.CANCELLED);
                        auction.setWinnerUser(null);
                        donationAuctionRepository.save(auction);
                        return;
                }

                DonationAuctionBid winningBid = winningBidOptional.get();
                User winner = winningBid.getUser();
                User productOwner = auction.getProduct().getUser();
                Integer winningPoints = winningBid.getBidPoints();

                log.info("Donation auction {} won by user {} with {} points",
                                auction.getId(), winner.getId(), winningPoints);

                // === WINNER: Deduct points and clear reservation ===
                Integer winnerPreviousPoints = winner.getDonationPoints();
                Integer winnerPreviousReserved = winner.getReservedPoints();

                // Deduct the bid points from total donation points
                winner.setDonationPoints(winner.getDonationPoints() - winningPoints);

                // Clear the reserved points (or decrement by bid amount)
                winner.setReservedPoints(Math.max(0, winner.getReservedPoints() - winningPoints));

                userRepository.save(winner);

                log.info("Winner user {} points: {} -> {}, reserved: {} -> {}",
                                winner.getId(), winnerPreviousPoints, winner.getDonationPoints(),
                                winnerPreviousReserved, winner.getReservedPoints());

                // === PRODUCT OWNER: Receive points ===
                Integer ownerPreviousPoints = productOwner.getDonationPoints();
                productOwner.setDonationPoints(productOwner.getDonationPoints() + winningPoints);
                userRepository.save(productOwner);

                log.info("Product owner user {} received {} points: {} -> {}",
                                productOwner.getId(), winningPoints, ownerPreviousPoints,
                                productOwner.getDonationPoints());

                // === AUCTION: Update status ===
                auction.setStatus(DonationAuctionStatus.ENDED);
                auction.setWinnerUser(winner);
                auction.setCurrentPoints(winningPoints);
                donationAuctionRepository.save(auction);

                // === PRODUCT: Mark as sold ===
                Product product = auction.getProduct();
                product.setStatus(ProductStatus.SOLD);
                product.setIsSold(true);
                product.setSoldAt(soldAt);
                product.setBuyer(winner);
                productRepository.save(product);

                // === LOSERS: Clear reserved points ===
                List<DonationAuctionBid> uniqueLoserBids = donationAuctionBidRepository
                                .findUniqueLoserBidsPerUser(auction.getId());

                Long winnerUserId = winner.getId();

                Set<User> losingUsers = uniqueLoserBids.stream()
                                .map(DonationAuctionBid::getUser)
                                .filter(Objects::nonNull)
                                .filter(u -> !winnerUserId.equals(u.getId()))
                                .collect(Collectors.toCollection(LinkedHashSet::new));

                for (User loser : losingUsers) {
                        Integer loserPreviousReserved = loser.getReservedPoints();

                        // Find all losing bids by this user on this auction
                        List<DonationAuctionBid> loserBids = donationAuctionBidRepository
                                        .findByDonationAuction_IdAndUser_Id(auction.getId(), loser.getId());

                        // Sum up all reserved points from this auction for this user
                        Integer pointsToRelease = loserBids.stream()
                                        .filter(bid -> !bid.getIsWinning())
                                        .map(DonationAuctionBid::getBidPoints)
                                        .max(Integer::compareTo) // Get the highest bid amount (which should be
                                                                 // reserved)
                                        .orElse(0);

                        // Release reserved points
                        loser.setReservedPoints(Math.max(0, loser.getReservedPoints() - pointsToRelease));
                        userRepository.save(loser);

                        log.info("Released {} reserved points for losing user {}. Reserved: {} -> {}",
                                        pointsToRelease, loser.getId(), loserPreviousReserved,
                                        loser.getReservedPoints());
                }

                // === NOTIFICATIONS ===
                notificationService.notifyWinner(auction, winningBid);
                notificationService.notifyLosers(auction, winningPoints, losingUsers);
                notificationService.notifyProductOwner(auction, winningBid);

                log.info("Successfully finalized donation auction {}", auction.getId());
        }
}
