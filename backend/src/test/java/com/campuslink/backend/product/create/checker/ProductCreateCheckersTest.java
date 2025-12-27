package com.campuslink.backend.product.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.enums.ProductCondition;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductCreateCheckers Tests")
class ProductCreateCheckersTest {

        @InjectMocks
        private ProductCreateCheckers checkers;

        // ProductCreateRequestDTO parameter order:
        // userId, categoryId, subcategoryId, title, description, price, isFree,
        // isNegotiable,
        // productCondition, imageUrls, meetingLocation, deliveryMethod, listingType,
        // auctionStartingPrice, auctionDurationDays, auctionMinimumBidIncrement,
        // donationStartingPoints, donationDurationDays
        private ProductCreateRequestDTO createDto(
                        String title,
                        String description,
                        BigDecimal price,
                        Boolean isFree,
                        String listingType,
                        BigDecimal auctionStartingPrice,
                        Integer auctionDurationDays,
                        Integer donationStartingPoints,
                        Integer donationDurationDays) {
                return new ProductCreateRequestDTO(
                                1L, // userId
                                1L, // categoryId
                                1L, // subcategoryId
                                title,
                                description,
                                price,
                                isFree,
                                true, // isNegotiable
                                ProductCondition.NEW, // productCondition
                                List.of("image1.jpg"), // imageUrls
                                "Campus Center", // meetingLocation
                                "IN_PERSON", // deliveryMethod
                                listingType, // listingType
                                auctionStartingPrice, // auctionStartingPrice
                                auctionDurationDays, // auctionDurationDays
                                null, // auctionMinimumBidIncrement
                                donationStartingPoints, // donationStartingPoints
                                donationDurationDays); // donationDurationDays
        }

        @Nested
        @DisplayName("Universal Rules Tests")
        class UniversalRulesTests {

                @Test
                @DisplayName("Should throw when free product has non-zero price")
                void shouldThrowWhenFreeProductHasPrice() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Test Product", "Description", BigDecimal.valueOf(100),
                                        true, "SALE", null, null, null, null);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("price must be 0");
                }

                @Test
                @DisplayName("Should throw when title is empty")
                void shouldThrowWhenTitleEmpty() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "", "Description", BigDecimal.valueOf(100),
                                        false, "SALE", null, null, null, null);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("Title cannot be empty");
                }

                @Test
                @DisplayName("Should throw when description is empty")
                void shouldThrowWhenDescriptionEmpty() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Test Product", "", BigDecimal.valueOf(100),
                                        false, "SALE", null, null, null, null);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("Description cannot be empty");
                }

                @Test
                @DisplayName("Should pass for valid sale product")
                void shouldPassForValidSaleProduct() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Test Product", "Description", BigDecimal.valueOf(100),
                                        false, "SALE", null, null, null, null);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(dto));
                }
        }

        @Nested
        @DisplayName("Auction Rules Tests")
        class AuctionRulesTests {

                @Test
                @DisplayName("Should throw when auction starting price is zero with no price")
                void shouldThrowWhenAuctionStartingPriceZero() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Auction Product", "Description", BigDecimal.ZERO,
                                        false, "AUCTION", BigDecimal.ZERO, 7, null, null);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("starting price must be greater than 0");
                }

                @Test
                @DisplayName("Should throw when auction duration exceeds 30 days")
                void shouldThrowWhenDurationExceeds30Days() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Auction Product", "Description", BigDecimal.valueOf(100),
                                        false, "AUCTION", BigDecimal.valueOf(50), 31, null, null);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("between 1 and 30 days");
                }

                @Test
                @DisplayName("Should pass for valid auction product")
                void shouldPassForValidAuction() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Auction Product", "Description", BigDecimal.valueOf(100),
                                        false, "AUCTION", BigDecimal.valueOf(50), 7, null, null);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(dto));
                }
        }

        @Nested
        @DisplayName("Donation Rules Tests")
        class DonationRulesTests {

                @Test
                @DisplayName("Should throw when donation product is not marked as free")
                void shouldThrowWhenDonationNotFree() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Donation Product", "Description", BigDecimal.ZERO,
                                        false, "DONATION", null, null, 10, 7);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("must be marked as free");
                }

                @Test
                @DisplayName("Should throw when donation duration exceeds 30 days")
                void shouldThrowWhenDonationDurationExceeds30Days() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Donation Product", "Description", BigDecimal.ZERO,
                                        true, "DONATION", null, null, 10, 31);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("between 1 and 30 days");
                }

                @Test
                @DisplayName("Should throw when donation starting points is negative")
                void shouldThrowWhenDonationPointsNegative() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Donation Product", "Description", BigDecimal.ZERO,
                                        true, "DONATION", null, null, -5, 7);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("cannot be negative");
                }

                @Test
                @DisplayName("Should pass for valid donation product")
                void shouldPassForValidDonation() {
                        // Given
                        ProductCreateRequestDTO dto = createDto(
                                        "Donation Product", "Description", BigDecimal.ZERO,
                                        true, "DONATION", null, null, 10, 7);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(dto));
                }
        }
}
