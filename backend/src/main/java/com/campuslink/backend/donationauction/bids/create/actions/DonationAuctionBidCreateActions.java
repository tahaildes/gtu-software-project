package com.campuslink.backend.donationauction.bids.create.actions;

import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.bids.repository.DonationAuctionBidRepository;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.repository.DonationAuctionRepository;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@AllArgsConstructor
@Component
@Slf4j
public class DonationAuctionBidCreateActions {

    private final DonationAuctionRepository donationAuctionRepository;
    private final DonationAuctionBidRepository donationAuctionBidRepository;
    private final UserRepository userRepository;

    /**
     * Creates a donation auction bid with point reservation logic.
     * 
     * <p>
     * Critical Point Management Logic:
     * 1. If bidder has existing active bids on this auction, adjust reserved points
     * by the difference
     * 2. If there's a different winning bidder, release their reserved points
     * completely
     * 3. Reserve points for the new bid
     * 4. Validate available points (donationPoints - reservedPoints >= 0)
     * 
     * @param dto             The bid creation request
     * @param donationAuction The donation auction being bid on
     * @param lastWinningBid  The current winning bid (if any)
     * @param bidderUser      The user placing the bid
     * @return The created bid entity
     */
    @Transactional
    public DonationAuctionBid create(
            final DonationAuctionBidCreateRequestDTO dto,
            final DonationAuction donationAuction,
            final DonationAuctionBid lastWinningBid,
            final User bidderUser) {
        Integer newBidPoints = dto.bidPoints();

        // Step 1: Check if bidder has an existing winning bid on this auction
        List<DonationAuctionBid> bidderExistingBids = donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(
                donationAuction.getId(),
                bidderUser.getId());

        // Find if bidder has any previous bids
        Optional<DonationAuctionBid> bidderPreviousBid = bidderExistingBids.stream()
                .filter(bid -> bid.getIsWinning())
                .findFirst();

        // Step 2: Handle the previous winning bidder (if different from current bidder)
        if (lastWinningBid != null && !lastWinningBid.getUser().getId().equals(bidderUser.getId())) {
            // Release previous winner's reserved points
            User previousWinner = lastWinningBid.getUser();
            Integer previousReservedPoints = lastWinningBid.getBidPoints();

            previousWinner.setReservedPoints(previousWinner.getReservedPoints() - previousReservedPoints);
            userRepository.save(previousWinner);

            log.info("Released {} reserved points for user {} who was outbid",
                    previousReservedPoints, previousWinner.getId());

            // Mark previous bid as not winning
            lastWinningBid.setIsWinning(false);
            donationAuctionBidRepository.save(lastWinningBid);
        }

        // Step 3: Calculate points to reserve for this new bid
        Integer pointsToReserve = newBidPoints;

        if (bidderPreviousBid.isPresent()) {
            // Bidder is re-bidding: only reserve the difference
            Integer previousBidPoints = bidderPreviousBid.get().getBidPoints();
            pointsToReserve = newBidPoints - previousBidPoints;

            log.info("User {} is rebidding. Previous: {}, New: {}, Additional reserve: {}",
                    bidderUser.getId(), previousBidPoints, newBidPoints, pointsToReserve);

            // Mark old bid as not winning
            bidderPreviousBid.get().setIsWinning(false);
            donationAuctionBidRepository.save(bidderPreviousBid.get());
        }

        // Step 4: Reserve points for the bidder
        bidderUser.setReservedPoints(bidderUser.getReservedPoints() + pointsToReserve);

        // Step 5: Validate available points
        Integer availablePoints = bidderUser.getDonationPoints() - bidderUser.getReservedPoints();
        if (availablePoints < 0) {
            throw new IllegalStateException(
                    String.format("Insufficient donation points. User has %d total, %d reserved, %d available",
                            bidderUser.getDonationPoints(),
                            bidderUser.getReservedPoints(),
                            availablePoints));
        }

        userRepository.save(bidderUser);

        log.info("Reserved {} points for user {}. Total: {}, Reserved: {}, Available: {}",
                pointsToReserve, bidderUser.getId(), bidderUser.getDonationPoints(),
                bidderUser.getReservedPoints(), availablePoints);

        // Step 6: Create the new bid
        DonationAuctionBid newBid = DonationAuctionBid.builder()
                .donationAuction(donationAuction)
                .user(bidderUser)
                .bidPoints(newBidPoints)
                .isWinning(true)
                .build();

        newBid = donationAuctionBidRepository.save(newBid);

        // Step 7: Update donation auction
        donationAuction.setCurrentPoints(newBid.getBidPoints());
        donationAuction.setTotalBidCount(donationAuction.getTotalBidCount() + 1);
        donationAuctionRepository.save(donationAuction);

        log.info("Created donation auction bid {} for auction {} with {} points",
                newBid.getId(), donationAuction.getId(), newBidPoints);

        return newBid;
    }
}
