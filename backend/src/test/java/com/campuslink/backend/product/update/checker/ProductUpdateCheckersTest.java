package com.campuslink.backend.product.update.checker;

import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductUpdateCheckers Tests")
class ProductUpdateCheckersTest {

        @Mock
        private AuctionRepository auctionRepository;

        @InjectMocks
        private ProductUpdateCheckers checkers;

        private Product product;
        private ProductUpdateRequestDTO standardDto;

        @BeforeEach
        void setUp() {
                User owner = User.builder()
                                .id(1L)
                                .email("owner@gtu.edu.tr")
                                .build();

                product = Product.builder()
                                .id(1L)
                                .title("Test Product")
                                .user(owner)
                                .isSold(false)
                                .isNegotiable(false)
                                .isFree(false)
                                .build();

                standardDto = new ProductUpdateRequestDTO(
                                1L, 1L, 1L, 1L,
                                "Updated Title",
                                "Updated Description",
                                BigDecimal.valueOf(100),
                                false, false,
                                ProductCondition.LIKE_NEW,
                                "Campus", "Hand Delivery",
                                List.of(),
                                "SALE",
                                null, null, null, null, null);
        }

        @Nested
        @DisplayName("Sold Product Checks")
        class SoldProductTests {

                @Test
                @DisplayName("Should throw when trying to update sold product")
                void shouldThrowWhenProductIsSold() {
                        // Given
                        product.setIsSold(true);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(product, standardDto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("Satılmış bir ürün güncellenemez");
                }

                @Test
                @DisplayName("Should pass when product is not sold")
                void shouldPassWhenProductIsNotSold() {
                        // Given
                        product.setIsSold(false);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(product, standardDto));
                }
        }

        @Nested
        @DisplayName("Listing Type Change Checks")
        class ListingTypeChangeTests {

                @Test
                @DisplayName("Should throw when changing auction type with active bids")
                void shouldThrowWhenChangingFromAuctionWithBids() {
                        // Given - Product is currently auction
                        product.setIsNegotiable(true);
                        product.setIsFree(false);

                        // Auction has bids
                        Auction activeAuction = Auction.builder()
                                        .id(1L)
                                        .product(product)
                                        .status(AuctionStatus.ACTIVE)
                                        .totalBidCount(5)
                                        .build();
                        when(auctionRepository.findByProductAndStatus(product, AuctionStatus.ACTIVE))
                                        .thenReturn(Optional.of(activeAuction));

                        // DTO says changing to non-auction
                        ProductUpdateRequestDTO changingDto = new ProductUpdateRequestDTO(
                                        1L, 1L, 1L, 1L,
                                        "Title", "Desc",
                                        BigDecimal.valueOf(100),
                                        false, false,
                                        ProductCondition.NEW,
                                        "Campus", "Hand",
                                        List.of(),
                                        "SALE",
                                        null, null, null, null, null);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(product, changingDto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("Aktif teklifi olan bir açık artırma");
                }

                @Test
                @DisplayName("Should pass when changing auction type without bids")
                void shouldPassWhenChangingFromAuctionWithoutBids() {
                        // Given - Product is currently auction
                        product.setIsNegotiable(true);
                        product.setIsFree(false);

                        // Auction has NO bids
                        Auction activeAuction = Auction.builder()
                                        .id(1L)
                                        .product(product)
                                        .status(AuctionStatus.ACTIVE)
                                        .totalBidCount(0)
                                        .build();
                        when(auctionRepository.findByProductAndStatus(product, AuctionStatus.ACTIVE))
                                        .thenReturn(Optional.of(activeAuction));

                        // DTO says changing to non-auction
                        ProductUpdateRequestDTO changingDto = new ProductUpdateRequestDTO(
                                        1L, 1L, 1L, 1L,
                                        "Title", "Desc",
                                        BigDecimal.valueOf(100),
                                        false, false,
                                        ProductCondition.NEW,
                                        "Campus", "Hand",
                                        List.of(),
                                        "SALE",
                                        null, null, null, null, null);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(product, changingDto));
                }

                @Test
                @DisplayName("Should pass when not changing from auction")
                void shouldPassWhenNotChangingFromAuction() {
                        // Given - Product is NOT currently auction
                        product.setIsNegotiable(false);
                        product.setIsFree(false);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(product, standardDto));
                        verify(auctionRepository, never()).findByProductAndStatus(any(), any());
                }

                @Test
                @DisplayName("Should pass when staying as auction")
                void shouldPassWhenStayingAsAuction() {
                        // Given - Product is currently auction
                        product.setIsNegotiable(true);
                        product.setIsFree(false);

                        // DTO says staying as auction
                        ProductUpdateRequestDTO stayingAuctionDto = new ProductUpdateRequestDTO(
                                        1L, 1L, 1L, 1L,
                                        "Title", "Desc",
                                        BigDecimal.valueOf(100),
                                        false, true,
                                        ProductCondition.NEW,
                                        "Campus", "Hand",
                                        List.of(),
                                        "AUCTION",
                                        BigDecimal.valueOf(100), 7, BigDecimal.TEN, null, null);

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.check(product, stayingAuctionDto));
                        verify(auctionRepository, never()).findByProductAndStatus(any(), any());
                }
        }

        @Nested
        @DisplayName("Null and Edge Cases")
        class EdgeCaseTests {

                @Test
                @DisplayName("Should throw when product is null")
                void shouldThrowWhenProductIsNull() {
                        // When & Then
                        assertThatThrownBy(() -> checkers.check(null, standardDto))
                                        .isInstanceOf(NullPointerException.class);
                }

                @Test
                @DisplayName("Should handle null DTO by checking product state")
                void shouldHandleNullDto() {
                        // Given - product is sold so it will throw before accessing DTO
                        product.setIsSold(true);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(product, null))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("Satılmış bir ürün güncellenemez");
                }

                @Test
                @DisplayName("Should handle product with null isSold gracefully")
                void shouldHandleNullIsSold() {
                        // Given
                        product.setIsSold(null);

                        // When & Then - Should not throw for null isSold (treated as false)
                        assertThatNoException().isThrownBy(() -> checkers.check(product, standardDto));
                }
        }
}
