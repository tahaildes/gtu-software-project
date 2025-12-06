package com.campuslink.backend.auction.bids.controller;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.service.AuctionBidService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auction-bids")
@Tag(name = "Auction Bid API", description = "Müzayede teklif işlemleri")
@RequiredArgsConstructor
public class AuctionBidController {

    private final AuctionBidService auctionBidService;

    @Operation(summary = "Yeni müzayede teklifi oluştur", description = "Belirtilen müzayedeye yeni bir teklif ekler.")
    @PostMapping("/create")
    public RestResponse<Long> createAuctionBid(@Valid @RequestBody AuctionBidCreateRequestDTO dto) {
        return auctionBidService.create(dto);
    }
}