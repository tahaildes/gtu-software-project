package com.campuslink.backend.auction.controller;

import com.campuslink.backend.auction.create.service.AuctionCreateService;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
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
@RequestMapping("/api/auctions") // URL yolunu açık artırmalar için uygun şekilde değiştirdik
@Tag(name = "Auction API", description = "Açık artırma yönetimi işlemleri") // Swagger etiketini güncelledik
@RequiredArgsConstructor
public class AuctionController {

    // Bağımlılık: AuctionCreateService enjekte edilir.
    private final AuctionCreateService auctionCreateService;

    @Operation(summary = "Yeni açık artırma oluştur", description = "Bir ürün için yeni bir açık artırma başlatır.")
    @PostMapping("/create")
    public RestResponse<Long> createAuction(@Valid @RequestBody AuctionCreateRequestDTO dto) {
        // AuctionCreateService metodu çağrılır.
        return auctionCreateService.createAuction(dto);
    }
}