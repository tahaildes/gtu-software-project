package com.campuslink.backend.auction.bids.create.actions;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.bids.repository.AuctionBidRepository;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.user.entity.User;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class AuctionBidCreateActions {

    private final AuctionRepository auctionRepository;
    private final AuctionBidRepository auctionBidRepository;

    @Transactional
    public AuctionBid create(final AuctionBidCreateRequestDTO dto, final Auction auction, final AuctionBid lastWinningBid, final User bidderUser) {

        if (lastWinningBid != null) {
            lastWinningBid.setIsWinning(false);
            auctionBidRepository.save(lastWinningBid);
        }

        AuctionBid newBid = AuctionBid.builder()
                .auction(auction)
                .user(bidderUser)
                .bidAmount(dto.bidAmount())
                .isWinning(true) // DEFAULT
                .build();

        newBid = auctionBidRepository.save(newBid);

        auction.setCurrentPrice(newBid.getBidAmount());
        auction.setTotalBidCount(auction.getTotalBidCount() + 1);

        auctionRepository.save(auction);
        return newBid;
    }
}