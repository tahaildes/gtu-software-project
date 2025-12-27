package com.campuslink.backend.auction.bids.create.checker;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuctionBidCreateCheckers Tests")
class AuctionBidCreateCheckersTest {

    @InjectMocks
    private AuctionBidCreateCheckers checkers;

    private Auction activeAuction;
    private User bidder;
    private User owner;
    private Product product;

    @BeforeEach
    void setUp() {
        owner = User.builder()
                .id(1L)
                .email("owner@gtu.edu.tr")
                .build();

        bidder = User.builder()
                .id(2L)
                .email("bidder@gtu.edu.tr")
                .build();

        product = Product.builder()
                .id(1L)
                .user(owner)
                .build();

        activeAuction = Auction.builder()
                .id(1L)
                .product(product)
                .status(AuctionStatus.ACTIVE)
                .startingPrice(BigDecimal.valueOf(100))
                .currentPrice(BigDecimal.valueOf(100))
                .minimumBidIncrement(BigDecimal.valueOf(10))
                .endTime(LocalDateTime.now().plusDays(3))
                .build();
    }

    @Nested
    @DisplayName("Auction Status Check")
    class AuctionStatusTests {

        @Test
        @DisplayName("Should throw when auction is not active")
        void shouldThrowWhenAuctionNotActive() {
            // Given
            Auction closedAuction = Auction.builder()
                    .id(1L)
                    .product(product)
                    .status(AuctionStatus.ENDED)
                    .currentPrice(BigDecimal.valueOf(100))
                    .minimumBidIncrement(BigDecimal.valueOf(10))
                    .build();
            AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));

            // When & Then
            assertThatThrownBy(() -> checkers.check(closedAuction, dto, bidder))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("aktif değil");
        }

        @Test
        @DisplayName("Should throw when auction has expired")
        void shouldThrowWhenAuctionExpired() {
            // Given
            Auction expiredAuction = Auction.builder()
                    .id(1L)
                    .product(product)
                    .status(AuctionStatus.ACTIVE)
                    .currentPrice(BigDecimal.valueOf(100))
                    .minimumBidIncrement(BigDecimal.valueOf(10))
                    .endTime(LocalDateTime.now().minusHours(1)) // Expired
                    .build();
            AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));

            // When & Then
            assertThatThrownBy(() -> checkers.check(expiredAuction, dto, bidder))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("süresi doldu");
        }
    }

    @Nested
    @DisplayName("Own Product Bid Check")
    class OwnProductBidTests {

        @Test
        @DisplayName("Should throw when bidding on own product")
        void shouldThrowWhenBiddingOnOwnProduct() {
            // When & Then
            assertThatThrownBy(() -> checkers.checkBidderIsNotOwnProductOwner(activeAuction, owner))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Kendi ürünün");
        }

        @Test
        @DisplayName("Should not throw when bidding on others product")
        void shouldNotThrowWhenBiddingOnOthersProduct() {
            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkBidderIsNotOwnProductOwner(activeAuction, bidder));
        }
    }

    @Nested
    @DisplayName("Minimum Bid Increment Check")
    class MinimumBidIncrementTests {

        @Test
        @DisplayName("Should throw when bid is below minimum increment")
        void shouldThrowWhenBidBelowMinimum() {
            // Given - Current: 100, Min increment: 10, Minimum allowed: 110
            AuctionBidCreateRequestDTO lowBidDto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(105));

            // When & Then
            assertThatThrownBy(() -> checkers.checkBidGreaterThanCurrentPrice(activeAuction, lowBidDto))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("minimum artış");
        }

        @Test
        @DisplayName("Should not throw when bid meets minimum increment")
        void shouldNotThrowWhenBidMeetsMinimum() {
            // Given - Current: 100, Min increment: 10, Minimum allowed: 110
            AuctionBidCreateRequestDTO validBidDto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(110));

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkBidGreaterThanCurrentPrice(activeAuction, validBidDto));
        }

        @Test
        @DisplayName("Should not throw when bid exceeds minimum increment")
        void shouldNotThrowWhenBidExceedsMinimum() {
            // Given
            AuctionBidCreateRequestDTO highBidDto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(200));

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkBidGreaterThanCurrentPrice(activeAuction, highBidDto));
        }
    }

    @Nested
    @DisplayName("Full Check Integration")
    class FullCheckTests {

        @Test
        @DisplayName("Should pass all checks for valid bid")
        void shouldPassForValidBid() {
            // Given
            AuctionBidCreateRequestDTO validDto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(120));

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(activeAuction, validDto, bidder));
        }
    }
}
