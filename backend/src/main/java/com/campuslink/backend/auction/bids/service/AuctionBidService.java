package com.campuslink.backend.auction.bids.service;

import com.campuslink.backend.auction.bids.create.service.AuctionBidCreateService;
import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.bids.repository.AuctionBidRepository;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.service.AuctionService;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@RequiredArgsConstructor
@Transactional
@Service
public class AuctionBidService {

    private final AuctionBidCreateService auctionBidCreateService;
    private final AuctionBidRepository auctionBidRepository;
    private final AuctionService auctionService;
    private final UserService userService;

    public RestResponse<Long> create(AuctionBidCreateRequestDTO dto) {
        Auction auction = auctionService.findByIdInternal(dto.auctionId());
        AuctionBid lastWinningBid = findLastWinningBid(dto.auctionId());
        User bidderUser = userService.findByIdInternal(dto.userId());

        return auctionBidCreateService.create(dto, auction, lastWinningBid, bidderUser);
    }

    public AuctionBid findByIdInternal(Long id) {
        return auctionBidRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Auction bid not found."));
    }

    public AuctionBid findLastWinningBid(final Long auctionId) {
        Optional<AuctionBid> optionalAuctionBid = auctionBidRepository.findByAuction_IdAndIsWinning(auctionId, true);

        return optionalAuctionBid.orElse(null);
    }
}