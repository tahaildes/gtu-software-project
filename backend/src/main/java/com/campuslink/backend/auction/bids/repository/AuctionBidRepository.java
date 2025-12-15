package com.campuslink.backend.auction.bids.repository;

import com.campuslink.backend.auction.bids.entity.AuctionBid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AuctionBidRepository extends JpaRepository<AuctionBid, Long> {

    Optional<AuctionBid> findByAuction_IdAndIsWinning(Long auctionId, Boolean isWinning);

    Optional<AuctionBid> findByAuction_IdAndIsWinningOrderByBidAmountDescCreatedAtAsc(Long auctionId, Boolean isWinning);

    @Query(value = """
                select distinct on (b.user_id) b.*
                from t_auction_bids b
                where b.auction_id = :auctionId
                  and b.is_winning = false
                order by b.user_id, b.created_at desc
            """, nativeQuery = true)
    List<AuctionBid> findUniqueLoserBidsPerUser(@Param("auctionId") Long auctionId);

}
