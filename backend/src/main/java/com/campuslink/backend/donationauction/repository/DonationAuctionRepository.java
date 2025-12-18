package com.campuslink.backend.donationauction.repository;

import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DonationAuctionRepository extends JpaRepository<DonationAuction, Long> {

    /**
     * Find donation auction by product ID
     */
    Optional<DonationAuction> findByProductId(Long productId);

    /**
     * Find donation auctions by status and end time before the specified time
     * Used by scheduled task to finalize expired auctions
     */
    List<DonationAuction> findByStatusAndEndTimeBefore(DonationAuctionStatus status, LocalDateTime endTime);
}
