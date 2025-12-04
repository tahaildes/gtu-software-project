package com.campuslink.backend.auction.bids.create.service;

import com.campuslink.backend.auction.bids.create.actions.AuctionBidCreateActions;
import com.campuslink.backend.auction.bids.create.checker.AuctionBidCreateCheckers;
import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class AuctionBidCreateService {

    private final AuctionBidCreateCheckers checkers;
    private final AuctionBidCreateActions actions;

    @Transactional
    public RestResponse<Long> create(final AuctionBidCreateRequestDTO dto, final Auction auction, final AuctionBid lastWinningBid, final User bidderUser) {

        checkers.check(auction, dto, bidderUser);
        AuctionBid auctionBid = actions.create(dto, auction, lastWinningBid, bidderUser);
        
        return RestResponse.success(auctionBid.getId(), "Teklifiniz başarıyla kaydedildi.");
    }
}
