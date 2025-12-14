package com.campuslink.backend.auction.bids.repository;

import com.campuslink.backend.auction.bids.entity.AuctionBid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AuctionBidRepository extends JpaRepository<AuctionBid, Long> {

    Optional<AuctionBid> findByAuction_IdAndIsWinning(Long auctionId, Boolean isWinning);

    Optional<AuctionBid> findByAuction_IdAndIsWinningOrderByBidAmountDescCreatedAtAsc(Long auctionId, Boolean isWinning);
}
