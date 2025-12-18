package com.campuslink.backend.donationauction.bids.create.checker;

import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@RequiredArgsConstructor
@Component
public class DonationAuctionBidCreateCheckers {

    public void check(DonationAuction donationAuction, DonationAuctionBidCreateRequestDTO dto, User bidderUser) {
        checkAuctionIsStillOpen(donationAuction);
        checkBidderIsNotOwnProductOwner(donationAuction, bidderUser);
        checkBidGreaterThanCurrentPoints(donationAuction, dto);
        checkBidderHasEnoughPoints(bidderUser, dto, donationAuction);
    }

    private void checkAuctionIsStillOpen(DonationAuction donationAuction) {
        if (!DonationAuctionStatus.ACTIVE.equals(donationAuction.getStatus())) {
            throw new BusinessException("This donation auction is no longer active.");
        }

        LocalDateTime endTime = donationAuction.getEndTime();
        if (endTime != null && LocalDateTime.now().isAfter(endTime)) {
            throw new BusinessException("Cannot place new bids as the donation auction has expired.");
        }
    }

    public void checkBidderIsNotOwnProductOwner(DonationAuction donationAuction, User bidderUser) {

        if (donationAuction.getProduct() != null
                && donationAuction.getProduct().getUser() != null
                && donationAuction.getProduct().getUser().getId().equals(bidderUser.getId())) {
            throw new BusinessException("You cannot bid on your own donation.");
        }
    }

    public void checkBidGreaterThanCurrentPoints(DonationAuction donationAuction,
            DonationAuctionBidCreateRequestDTO dto) {

        Integer bidPoints = dto.bidPoints();
        Integer currentPoints = donationAuction.getCurrentPoints();
        Integer minIncrement = donationAuction.getMinimumBidIncrement();
        Integer minAllowed = currentPoints + minIncrement;

        if (bidPoints < minAllowed) {
            throw new BusinessException(
                    String.format(
                            "New bid does not meet the minimum increment rule. " +
                                    "Must be at least %d points or higher.",
                            minAllowed));
        }
    }

    /**
     * Check if bidder has enough donation points available
     * Available points = donationPoints - reservedPoints
     */
    public void checkBidderHasEnoughPoints(User bidderUser, DonationAuctionBidCreateRequestDTO dto,
            DonationAuction donationAuction) {
        Integer totalPoints = bidderUser.getDonationPoints();
        Integer reservedPoints = bidderUser.getReservedPoints();
        Integer availablePoints = totalPoints - reservedPoints;
        Integer bidPoints = dto.bidPoints();

        // If user already has bids on this auction, we need to account for that
        // The actual check happens in the Actions layer, but we do a preliminary check
        // here

        if (bidPoints > availablePoints) {
            throw new BusinessException(
                    String.format(
                            "Insufficient donation points. Total: %d points, Reserved: %d points, Available: %d points. "
                                    +
                                    "Bid requires: %d points.",
                            totalPoints, reservedPoints, availablePoints, bidPoints));
        }
    }
}
