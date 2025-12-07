package com.campuslink.backend.auction.repository;

import com.campuslink.backend.auction.entity.AuctionView;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionViewRepository extends JpaRepository<AuctionView, Long> {

    Page<AuctionView> findAll(Specification<AuctionView> spec, Pageable pageable);
}
