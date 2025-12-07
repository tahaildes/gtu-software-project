package com.campuslink.backend.auction.bids.repository;

import com.campuslink.backend.auction.bids.entity.AuctionBidView;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionBidViewRepository extends JpaRepository<AuctionBidView, Long> {

    Page<AuctionBidView> findAll(Specification<AuctionBidView> spec, Pageable pageable);
}
