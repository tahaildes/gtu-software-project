package com.campuslink.backend.donationauction.bids.service;

import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.bids.repository.DonationAuctionBidRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class DonationAuctionBidQueryService {

    private final DonationAuctionBidRepository donationAuctionBidRepository;

    /**
     * Find the current winning bid for a donation auction
     */
    public Optional<DonationAuctionBid> findWinningBid(Long auctionId) {
        return donationAuctionBidRepository
                .findFirstByDonationAuction_IdAndIsWinningTrueOrderByBidPointsDescCreatedAtAsc(auctionId);
    }

    /**
     * Find all bids for a specific donation auction
     */
    public List<DonationAuctionBid> findAllByAuction(Long auctionId) {
        return donationAuctionBidRepository.findByDonationAuction_IdOrderByCreatedAtDesc(auctionId);
    }

    /**
     * Find user's bids on a specific donation auction
     */
    public List<DonationAuctionBid> findByAuctionAndUser(Long auctionId, Long userId) {
        return donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(auctionId, userId);
    }

    /**
     * Find all bids by a user across all donation auctions
     */
    public List<DonationAuctionBid> findAllByUser(Long userId) {
        return donationAuctionBidRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }
}
