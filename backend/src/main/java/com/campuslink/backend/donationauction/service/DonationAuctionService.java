package com.campuslink.backend.donationauction.service;

import com.campuslink.backend.donationauction.create.service.DonationAuctionCreateService;
import com.campuslink.backend.donationauction.dto.request.DonationAuctionCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class DonationAuctionService {

    private final DonationAuctionCreateService createService;

    @Transactional
    public RestResponse<Long> createDonationAuction(DonationAuctionCreateRequestDTO dto, Product product) {
        log.info("Creating donation auction for product {}", product.getId());
        return createService.create(dto, product);
    }
}
