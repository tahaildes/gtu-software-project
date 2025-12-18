package com.campuslink.backend.donationauction.bids.controller;

import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.bids.service.DonationAuctionBidQueryService;
import com.campuslink.backend.donationauction.bids.service.DonationAuctionBidService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donation-auction-bids")
@Tag(name = "Donation Auction Bid API", description = "Bağış açık artırma teklif işlemleri")
@RequiredArgsConstructor
public class DonationAuctionBidController {

    private final DonationAuctionBidService donationAuctionBidService;
    private final DonationAuctionBidQueryService donationAuctionBidQueryService;

    @Operation(summary = "Yeni bağış açık artırma teklifi oluştur", description = "Belirtilen bağış açık artırmasına yeni bir teklif ekler ve puanları rezerve eder.")
    @PostMapping("/create")
    public RestResponse<Long> createDonationAuctionBid(@Valid @RequestBody DonationAuctionBidCreateRequestDTO dto) {
        return donationAuctionBidService.placeBid(dto);
    }

    @Operation(summary = "Bağış açık artırma tekliflerini listele", description = "Belirtilen bağış açık artırmasına ait tüm teklifleri getirir.")
    @GetMapping("/auction/{auctionId}")
    public RestResponse<List<DonationAuctionBid>> getBidsByAuction(@PathVariable Long auctionId) {
        List<DonationAuctionBid> bids = donationAuctionBidQueryService.findAllByAuction(auctionId);
        return RestResponse.success(bids, "Teklifler başarıyla getirildi.");
    }

    @Operation(summary = "Kullanıcının tüm tekliflerini listele", description = "Belirtilen kullanıcının tüm bağış açık artırma tekliflerini getirir.")
    @GetMapping("/user/{userId}")
    public RestResponse<List<DonationAuctionBid>> getBidsByUser(@PathVariable Long userId) {
        List<DonationAuctionBid> bids = donationAuctionBidQueryService.findAllByUser(userId);
        return RestResponse.success(bids, "Kullanıcı teklifleri başarıyla getirildi.");
    }
}
