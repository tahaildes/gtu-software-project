package com.campuslink.backend.donationauction.bids.create.checker;

import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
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

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;

@ExtendWith(MockitoExtension.class)
@DisplayName("DonationAuctionBidCreateCheckers Tests")
class DonationAuctionBidCreateCheckersTest {

        @InjectMocks
        private DonationAuctionBidCreateCheckers checkers;

        private DonationAuction activeAuction;
        private User bidder;
        private User owner;
        private Product product;

        @BeforeEach
        void setUp() {
                owner = User.builder()
                                .id(1L)
                                .email("owner@gtu.edu.tr")
                                .donationPoints(150)
                                .reservedPoints(0)
                                .build();

                bidder = User.builder()
                                .id(2L)
                                .email("bidder@gtu.edu.tr")
                                .donationPoints(150)
                                .reservedPoints(0)
                                .build();

                product = Product.builder()
                                .id(1L)
                                .user(owner)
                                .build();

                activeAuction = DonationAuction.builder()
                                .id(1L)
                                .product(product)
                                .status(DonationAuctionStatus.ACTIVE)
                                .startingPoints(10)
                                .currentPoints(10)
                                .minimumBidIncrement(5)
                                .endTime(LocalDateTime.now().plusDays(3))
                                .build();
        }

        @Nested
        @DisplayName("Auction Status Check")
        class AuctionStatusTests {

                @Test
                @DisplayName("Should throw exception when auction is not active")
                void shouldThrowWhenAuctionNotActive() {
                        // Given
                        DonationAuction closedAuction = DonationAuction.builder()
                                        .id(1L)
                                        .status(DonationAuctionStatus.ENDED)
                                        .build();
                        DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 15);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(closedAuction, dto, bidder))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("no longer active");
                }

                @Test
                @DisplayName("Should throw exception when auction has expired")
                void shouldThrowWhenAuctionExpired() {
                        // Given
                        DonationAuction expiredAuction = DonationAuction.builder()
                                        .id(1L)
                                        .product(product)
                                        .status(DonationAuctionStatus.ACTIVE)
                                        .currentPoints(10)
                                        .minimumBidIncrement(5)
                                        .endTime(LocalDateTime.now().minusHours(1)) // Expired
                                        .build();
                        DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 15);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(expiredAuction, dto, bidder))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("expired");
                }
        }

        @Nested
        @DisplayName("Own Product Bid Check")
        class OwnProductBidTests {

                @Test
                @DisplayName("Should throw exception when bidding on own product")
                void shouldThrowWhenBiddingOnOwnProduct() {
                        // Given
                        // When & Then
                        assertThatThrownBy(() -> checkers.checkBidderIsNotOwnProductOwner(activeAuction, owner))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("cannot bid on your own");
                }

                @Test
                @DisplayName("Should not throw when bidding on others product")
                void shouldNotThrowWhenBiddingOnOthersProduct() {
                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkBidderIsNotOwnProductOwner(activeAuction,
                                                        bidder));
                }
        }

        @Nested
        @DisplayName("Minimum Bid Increment Check")
        class MinimumBidIncrementTests {

                @Test
                @DisplayName("Should throw exception when bid is below minimum increment")
                void shouldThrowWhenBidBelowMinimum() {
                        // Given - Current: 10, Min increment: 5, Minimum allowed: 15
                        DonationAuctionBidCreateRequestDTO lowBidDto = new DonationAuctionBidCreateRequestDTO(1L, 2L,
                                        12);

                        // When & Then
                        assertThatThrownBy(() -> checkers.checkBidGreaterThanCurrentPoints(activeAuction, lowBidDto))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("minimum increment");
                }

                @Test
                @DisplayName("Should not throw when bid meets minimum increment")
                void shouldNotThrowWhenBidMeetsMinimum() {
                        // Given - Current: 10, Min increment: 5, Minimum allowed: 15
                        DonationAuctionBidCreateRequestDTO validBidDto = new DonationAuctionBidCreateRequestDTO(1L, 2L,
                                        15);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkBidGreaterThanCurrentPoints(activeAuction,
                                                        validBidDto));
                }

                @Test
                @DisplayName("Should not throw when bid exceeds minimum increment")
                void shouldNotThrowWhenBidExceedsMinimum() {
                        // Given
                        DonationAuctionBidCreateRequestDTO highBidDto = new DonationAuctionBidCreateRequestDTO(1L, 2L,
                                        25);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkBidGreaterThanCurrentPoints(activeAuction,
                                                        highBidDto));
                }
        }

        @Nested
        @DisplayName("Sufficient Points Check")
        class SufficientPointsTests {

                @Test
                @DisplayName("Should throw exception when bidder has insufficient points")
                void shouldThrowWhenInsufficientPoints() {
                        // Given - Bidder has 150 total, 140 reserved, only 10 available
                        User poorBidder = User.builder()
                                        .id(3L)
                                        .donationPoints(150)
                                        .reservedPoints(140)
                                        .build();
                        DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 3L, 15);

                        // When & Then
                        assertThatThrownBy(() -> checkers.checkBidderHasEnoughPoints(poorBidder, dto, activeAuction))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("Insufficient");
                }

                @Test
                @DisplayName("Should not throw when bidder has exact points needed")
                void shouldNotThrowWhenExactPointsAvailable() {
                        // Given - Bidder has 150 total, 135 reserved, exactly 15 available
                        User exactBidder = User.builder()
                                        .id(3L)
                                        .donationPoints(150)
                                        .reservedPoints(135)
                                        .build();
                        DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 3L, 15);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkBidderHasEnoughPoints(exactBidder, dto,
                                                        activeAuction));
                }

                @Test
                @DisplayName("Should not throw when bidder has more than enough points")
                void shouldNotThrowWhenSufficientPoints() {
                        // Given - Bidder has 150 total, 0 reserved
                        DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 15);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkBidderHasEnoughPoints(bidder, dto,
                                                        activeAuction));
                }
        }
}
