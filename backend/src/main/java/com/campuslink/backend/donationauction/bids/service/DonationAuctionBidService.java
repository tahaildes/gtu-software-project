package com.campuslink.backend.donationauction.bids.service;

import com.campuslink.backend.donationauction.bids.create.service.DonationAuctionBidCreateService;
import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.service.DonationAuctionQueryService;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class DonationAuctionBidService {

    private final DonationAuctionBidCreateService createService;
    private final DonationAuctionBidQueryService queryService;
    private final DonationAuctionQueryService auctionQueryService;
    private final UserService userService;

    @Transactional
    public RestResponse<Long> placeBid(DonationAuctionBidCreateRequestDTO dto) {
        log.info("Placing donation auction bid: auctionId={}, userId={}, bidPoints={}",
                dto.donationAuctionId(), dto.userId(), dto.bidPoints());

        // Fetch entities
        DonationAuction donationAuction = auctionQueryService.findById(dto.donationAuctionId());
        User bidderUser = userService.findByIdInternal(dto.userId());

        // Find current winning bid
        Optional<DonationAuctionBid> lastWinningBid = queryService.findWinningBid(dto.donationAuctionId());

        // Create the bid
        return createService.create(dto, donationAuction, lastWinningBid.orElse(null), bidderUser);
    }
}
