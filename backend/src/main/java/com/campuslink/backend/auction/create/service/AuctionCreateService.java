package com.campuslink.backend.auction.create.service;

import com.campuslink.backend.auction.create.action.AuctionCreateActions;
import com.campuslink.backend.auction.create.checker.AuctionCreateCheckers;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class AuctionCreateService {

    private final AuctionCreateCheckers checkers;
    private final AuctionCreateActions actions;
    private final ProductRepository productRepository;

    @Transactional
    public RestResponse<Long> createAuction(final AuctionCreateRequestDTO dto, final Product product) {

        checkers.check(dto, product);
        Auction auction = actions.create(dto, product);

        return RestResponse.success(auction.getId(), "Açık artırma başarıyla başlatıldı.");
    }
}