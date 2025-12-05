package com.campuslink.backend.auction.service;

import com.campuslink.backend.auction.create.service.AuctionCreateService;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Transactional
@Service
public class AuctionService {

    private final AuctionCreateService auctionCreateService;
    private final ProductService productService;

    public RestResponse<Long> create(AuctionCreateRequestDTO dto) {
        Product product = productService.findByIdInternal(dto.productId());

        return auctionCreateService.createAuction(dto, product);
    }
}