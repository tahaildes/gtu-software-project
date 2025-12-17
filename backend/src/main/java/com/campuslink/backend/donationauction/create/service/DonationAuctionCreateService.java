package com.campuslink.backend.donationauction.create.service;

import com.campuslink.backend.donationauction.create.actions.DonationAuctionCreateActions;
import com.campuslink.backend.donationauction.dto.request.DonationAuctionCreateRequestDTO;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class DonationAuctionCreateService {

    private final DonationAuctionCreateActions actions;

    @Transactional
    public RestResponse<Long> create(final DonationAuctionCreateRequestDTO dto, final Product product) {
        DonationAuction donationAuction = actions.create(dto, product);
        return RestResponse.success(donationAuction.getId(), "Bağış açık artırması başarıyla oluşturuldu.");
    }
}
