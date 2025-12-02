package com.campuslink.backend.auction.controller;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.service.AuctionService;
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
@RequestMapping("/api/auctions")
@Tag(name = "Auction API", description = "Açık artırma yönetimi işlemleri")
@RequiredArgsConstructor
public class AuctionController {
    private final AuctionService auctionService;

    @Operation(summary = "Yeni açık artırma oluştur", description = "Bir ürün için yeni bir açık artırma başlatır.")
    @PostMapping("/create")
    public RestResponse<Long> createAuction(@Valid @RequestBody AuctionCreateRequestDTO dto) {
        return auctionService.create(dto);
    }
}