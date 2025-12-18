package com.campuslink.backend.donationauction.controller;

import com.campuslink.backend.donationauction.dto.response.DonationAuctionResponseDTO;
import com.campuslink.backend.donationauction.service.DonationAuctionQueryService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donation-auctions")
@Tag(name = "Donation Auction API", description = "Donation auction operations")
@RequiredArgsConstructor
public class DonationAuctionController {

    private final DonationAuctionQueryService queryService;

    @Operation(summary = "List all donation auctions", description = "Retrieves all donation auctions in the system.")
    @GetMapping
    public RestResponse<List<DonationAuctionResponseDTO>> getAllDonationAuctions() {
        List<DonationAuctionResponseDTO> auctions = queryService.findAllAsDTO();
        return RestResponse.success(auctions, "Donation auctions retrieved successfully.");
    }

    @Operation(summary = "Get donation auction details", description = "Retrieves donation auction details by ID.")
    @GetMapping("/{id}")
    public RestResponse<DonationAuctionResponseDTO> getDonationAuctionById(@PathVariable Long id) {
        DonationAuctionResponseDTO auction = queryService.findByIdAsDTO(id);
        return RestResponse.success(auction, "Donation auction details retrieved successfully.");
    }

    @Operation(summary = "Get donation auction by product", description = "Retrieves donation auction by product ID.")
    @GetMapping("/product/{productId}")
    public RestResponse<DonationAuctionResponseDTO> getDonationAuctionByProductId(@PathVariable Long productId) {
        DonationAuctionResponseDTO auction = queryService.findByProductIdAsDTO(productId);
        return RestResponse.success(auction, "Donation auction retrieved successfully.");
    }
}
