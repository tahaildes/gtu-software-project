package com.campuslink.backend.donationauction.bids.repository;

import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DonationAuctionBidRepository extends JpaRepository<DonationAuctionBid, Long> {

    /**
     * Find the current winning bid for a donation auction
     */
    Optional<DonationAuctionBid> findFirstByDonationAuction_IdAndIsWinningTrueOrderByBidPointsDescCreatedAtAsc(
            Long auctionId);

    /**
     * Find all bids for a specific donation auction
     */
    List<DonationAuctionBid> findByDonationAuction_IdOrderByCreatedAtDesc(Long auctionId);

    /**
     * Find user's bid on a specific donation auction
     */
    List<DonationAuctionBid> findByDonationAuction_IdAndUser_Id(Long auctionId, Long userId);

    /**
     * Find unique losing bidders for notification
     * Returns one bid per user who lost (is_winning = false)
     */
    @Query("""
                SELECT b FROM DonationAuctionBid b
                WHERE b.donationAuction.id = :auctionId
                AND b.isWinning = false
                AND b.id IN (
                    SELECT MAX(b2.id) FROM DonationAuctionBid b2
                    WHERE b2.donationAuction.id = :auctionId
                    AND b2.isWinning = false
                    GROUP BY b2.user.id
                )
            """)
    List<DonationAuctionBid> findUniqueLoserBidsPerUser(@Param("auctionId") Long auctionId);

    /**
     * Find all bids by a user across all donation auctions
     */
    List<DonationAuctionBid> findByUser_IdOrderByCreatedAtDesc(Long userId);
}
