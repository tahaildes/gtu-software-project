package com.campuslink.backend.auction.create.action;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.product.entity.Product;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class AuctionCreateActions {

    private final AuctionRepository auctionRepository;

    public Auction create(AuctionCreateRequestDTO dto, Product product) {

        Auction auction = Auction.builder()

                .product(product)
                .startingPrice(dto.startingPrice())
                .currentPrice(dto.startingPrice())
                .minimumBidIncrement(dto.minimumBidIncrement())
                .startTime(dto.startTime())
                .endTime(dto.endTime())

                // Varsayılan değerler
                .status(AuctionStatus.ACTIVE)
                .totalBidCount(0)
                .build();

        return auctionRepository.save(auction);
    }
}