package com.campuslink.backend.donationauction.bids.create.service;

import com.campuslink.backend.donationauction.bids.create.actions.DonationAuctionBidCreateActions;
import com.campuslink.backend.donationauction.bids.create.checker.DonationAuctionBidCreateCheckers;
import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class DonationAuctionBidCreateService {

    private final DonationAuctionBidCreateCheckers checkers;
    private final DonationAuctionBidCreateActions actions;

    @Transactional
    public RestResponse<Long> create(
            final DonationAuctionBidCreateRequestDTO dto,
            final DonationAuction donationAuction,
            final DonationAuctionBid lastWinningBid,
            final User bidderUser) {
        checkers.check(donationAuction, dto, bidderUser);
        DonationAuctionBid donationAuctionBid = actions.create(dto, donationAuction, lastWinningBid, bidderUser);

        return RestResponse.success(donationAuctionBid.getId(), "Your donation bid has been successfully recorded.");
    }
}
