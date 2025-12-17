package com.campuslink.backend.product.update.service;

import com.campuslink.backend.auction.create.service.AuctionCreateService;
import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.media.service.MediaUploadService;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.entity.ProductImages;
import com.campuslink.backend.product.repository.ProductImagesRepository;
import com.campuslink.backend.product.update.action.ProductUpdateActions;
import com.campuslink.backend.product.update.checker.ProductUpdateCheckers;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductUpdateService {

    private final ProductUpdateCheckers checkers;
    private final ProductUpdateActions actions;
    private final ProductImagesRepository productImagesRepository;
    private final MediaUploadService mediaUploadService;
    private final AuctionRepository auctionRepository;
    private final AuctionCreateService auctionCreateService;

    @Transactional
    public RestResponse<Void> updateProduct(Product product, ProductUpdateRequestDTO dto, Category category,
            Subcategory subcategory) {

        checkers.check(product, dto);

        // Detect current listing type
        boolean isCurrentlyAuction = Boolean.TRUE.equals(product.getIsNegotiable())
                && !Boolean.TRUE.equals(product.getIsFree());
        boolean isCurrentlyDonation = Boolean.TRUE.equals(product.getIsFree());

        // Handle listing type transitions
        handleListingTypeTransition(product, dto, isCurrentlyAuction, isCurrentlyDonation);

        actions.update(dto, product, category, subcategory);

        if (dto.imageUrls() != null && !dto.imageUrls().isEmpty()) {
            updateProductImages(product, dto.imageUrls());
        }

        return RestResponse.success(null, "Product updated successfully.");
    }

    private void handleListingTypeTransition(Product product, ProductUpdateRequestDTO dto,
            boolean isCurrentlyAuction, boolean isCurrentlyDonation) {

        // Transition FROM AUCTION to something else
        if (isCurrentlyAuction && !dto.isAuction()) {
            cancelExistingAuction(product);
        }

        // Transition TO AUCTION from something else
        if (!isCurrentlyAuction && dto.isAuction()) {
            createAuctionForProduct(dto, product);
        }

        // TODO: Donation transitions will be handled when DonationService is
        // implemented
    }

    private void cancelExistingAuction(Product product) {
        Optional<Auction> activeAuction = auctionRepository.findByProductAndStatus(product, AuctionStatus.ACTIVE);
        if (activeAuction.isPresent()) {
            Auction auction = activeAuction.get();
            auction.setStatus(AuctionStatus.CANCELLED);
            auctionRepository.save(auction);
            log.info("Cancelled auction {} for product {} due to listing type change", auction.getId(),
                    product.getId());
        }
    }

    private void createAuctionForProduct(ProductUpdateRequestDTO dto, Product product) {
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
        log.info("Created auction for product {} due to listing type change", product.getId());
    }

    private void updateProductImages(Product product, List<String> newImageUrls) {
        List<ProductImages> existingImages = productImagesRepository.findAllByProductId(product.getId());

        List<String> urlsToDelete = existingImages.stream()
                .map(ProductImages::getImageUrl)
                .filter(url -> !newImageUrls.contains(url))
                .collect(Collectors.toList());

        if (!urlsToDelete.isEmpty()) {
            int deleted = mediaUploadService.deleteImages(urlsToDelete);
            log.info("Deleted {} images from Azure for product {}", deleted, product.getId());
        }

        productImagesRepository.deleteAll(existingImages);
        productImagesRepository.flush();

        List<ProductImages> newImages = new ArrayList<>();
        for (int i = 0; i < newImageUrls.size(); i++) {
            ProductImages img = ProductImages.builder()
                    .product(product)
                    .imageUrl(newImageUrls.get(i))
                    .isMain(i == 0)
                    .orderIndex(i)
                    .build();
            newImages.add(img);
        }
        productImagesRepository.saveAll(newImages);
    }
}
