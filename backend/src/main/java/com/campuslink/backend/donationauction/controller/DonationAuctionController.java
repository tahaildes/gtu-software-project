package com.campuslink.backend.donationauction.controller;

import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.service.DonationAuctionQueryService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donation-auctions")
@Tag(name = "Donation Auction API", description = "Bağış açık artırma işlemleri")
@RequiredArgsConstructor
public class DonationAuctionController {

    private final DonationAuctionQueryService queryService;

    @Operation(summary = "Tüm bağış açık artırmalarını listele", description = "Sistemdeki tüm bağış açık artırmalarını getirir.")
    @GetMapping
    public RestResponse<List<DonationAuction>> getAllDonationAuctions() {
        List<DonationAuction> auctions = queryService.findAll();
        return RestResponse.success(auctions, "Bağış açık artırmaları başarıyla getirildi.");
    }

    @Operation(summary = "Bağış açık artırma detayını getir", description = "ID'ye göre bağış açık artırma detayını getirir.")
    @GetMapping("/{id}")
    public RestResponse<DonationAuction> getDonationAuctionById(@PathVariable Long id) {
        DonationAuction auction = queryService.findById(id);
        return RestResponse.success(auction, "Bağış açık artırma detayı başarıyla getirildi.");
    }

    @Operation(summary = "Ürüne ait bağış açık artırmasını getir", description = "Ürün ID'sine göre bağış açık artırmasını getirir.")
    @GetMapping("/product/{productId}")
    public RestResponse<DonationAuction> getDonationAuctionByProductId(@PathVariable Long productId) {
        DonationAuction auction = queryService.findByProductId(productId);
        return RestResponse.success(auction, "Bağış açık artırma başarıyla getirildi.");
    }
}
