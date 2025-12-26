package com.campuslink.backend.product.create.service;

import com.campuslink.backend.auction.create.service.AuctionCreateService;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.donationauction.create.service.DonationAuctionCreateService;
import com.campuslink.backend.donationauction.dto.request.DonationAuctionCreateRequestDTO;
import com.campuslink.backend.product.create.action.ProductCreateActions;
import com.campuslink.backend.product.create.checker.ProductCreateCheckers;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@RequiredArgsConstructor
@Service
public class ProductCreateService {

    private final ProductCreateActions productCreateActions;
    private final ProductCreateCheckers productCreateCheckers;
    private final ProductCreateImageService productCreateImageService;
    private final AuctionCreateService auctionCreateService;
    private final DonationAuctionCreateService donationAuctionCreateService;

    @Transactional
    public RestResponse<Void> createProduct(ProductCreateRequestDTO dto, final User user, final Category category,
            final Subcategory subCategory) {
        productCreateCheckers.check(dto);

        Product product = productCreateActions.create(dto, user, category, subCategory);

        productCreateImageService.createImages(product, dto.imageUrls());

        if (dto.isAuction()) {
            createAuctionForProduct(dto, product);
        } else if (dto.isDonation()) {
            createDonationForProduct(dto, product);
        }

        return RestResponse.success(null, "Product created successfully.");
    }

    private void createAuctionForProduct(ProductCreateRequestDTO dto, Product product) {
        BigDecimal startingPrice = dto.auctionStartingPrice();
        if (startingPrice == null || startingPrice.compareTo(BigDecimal.ZERO) <= 0) {
            startingPrice = dto.price();
        }

        BigDecimal minimumBidIncrement = dto.auctionMinimumBidIncrement();
        if (minimumBidIncrement == null || minimumBidIncrement.compareTo(BigDecimal.ZERO) <= 0) {
            minimumBidIncrement = startingPrice
                    .multiply(new BigDecimal("0.05"))
                    .setScale(2, RoundingMode.CEILING);
            if (minimumBidIncrement.compareTo(BigDecimal.ONE) < 0) {
                minimumBidIncrement = BigDecimal.ONE;
            }
        }

        int durationDays = dto.auctionDurationDays() != null ? dto.auctionDurationDays() : 7;
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(durationDays);

        AuctionCreateRequestDTO auctionDto = new AuctionCreateRequestDTO(
                product.getId(),
                startingPrice,
                minimumBidIncrement,
                startTime,
                endTime);

        auctionCreateService.createAuction(auctionDto, product);
    }

    private void createDonationForProduct(ProductCreateRequestDTO dto, Product product) {
        Integer startingPoints = dto.donationStartingPoints();
        if (startingPoints == null || startingPoints <= 0) {
            startingPoints = 10; // Default starting points
        }

        Integer minimumBidIncrement = 1; // Default minimum increment for donation points

        int durationDays = dto.donationDurationDays() != null ? dto.donationDurationDays() : 7;

        DonationAuctionCreateRequestDTO donationDto = new DonationAuctionCreateRequestDTO(
                product.getId(),
                startingPoints,
                minimumBidIncrement,
                durationDays);

        donationAuctionCreateService.create(donationDto, product);
    }
}
