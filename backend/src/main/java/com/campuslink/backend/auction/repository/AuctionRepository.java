package com.campuslink.backend.auction.repository;

import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuctionRepository extends JpaRepository<Auction, Long> {

    boolean existsByProduct(Product product);
}
