package com.campuslink.backend.donationauction.bids.create.actions;

import com.campuslink.backend.donationauction.bids.dto.request.DonationAuctionBidCreateRequestDTO;
import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.bids.repository.DonationAuctionBidRepository;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import com.campuslink.backend.donationauction.repository.DonationAuctionRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("DonationAuctionBidCreateActions Tests")
class DonationAuctionBidCreateActionsTest {

    @Mock
    private DonationAuctionRepository donationAuctionRepository;

    @Mock
    private DonationAuctionBidRepository donationAuctionBidRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private DonationAuctionBidCreateActions actions;

    private DonationAuction auction;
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

        auction = DonationAuction.builder()
                .id(1L)
                .product(product)
                .status(DonationAuctionStatus.ACTIVE)
                .startingPoints(10)
                .currentPoints(10)
                .minimumBidIncrement(5)
                .totalBidCount(0)
                .endTime(LocalDateTime.now().plusDays(3))
                .build();
    }

    @Nested
    @DisplayName("First Bid Tests")
    class FirstBidTests {

        @Test
        @DisplayName("Should reserve full bid points for first bid")
        void shouldReserveFullPointsForFirstBid() {
            // Given
            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 20);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(Collections.emptyList());
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                b.setId(1L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            actions.create(dto, auction, null, bidder);

            // Then
            assertThat(bidder.getReservedPoints()).isEqualTo(20);
        }

        @Test
        @DisplayName("Should create bid marked as winning")
        void shouldCreateWinningBid() {
            // Given
            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 20);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(Collections.emptyList());
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                b.setId(1L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            DonationAuctionBid result = actions.create(dto, auction, null, bidder);

            // Then
            assertThat(result.getIsWinning()).isTrue();
            assertThat(result.getBidPoints()).isEqualTo(20);
        }

        @Test
        @DisplayName("Should update auction current points")
        void shouldUpdateAuctionCurrentPoints() {
            // Given
            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 25);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(Collections.emptyList());
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                b.setId(1L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            actions.create(dto, auction, null, bidder);

            // Then
            assertThat(auction.getCurrentPoints()).isEqualTo(25);
        }
    }

    @Nested
    @DisplayName("Re-bidding Tests (Same User Bidding Again)")
    class ReBiddingTests {

        @Test
        @DisplayName("Should reserve only difference when re-bidding")
        void shouldReserveOnlyDifferenceWhenRebidding() {
            // Given - User already has a winning bid of 20 points
            DonationAuctionBid existingBid = DonationAuctionBid.builder()
                    .id(1L)
                    .donationAuction(auction)
                    .user(bidder)
                    .bidPoints(20)
                    .isWinning(true)
                    .build();

            bidder.setReservedPoints(20); // Already reserved from first bid

            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 30);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(List.of(existingBid));
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                if (b.getId() == null)
                    b.setId(2L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            actions.create(dto, auction, existingBid, bidder);

            // Then - Should only add 10 more (30 - 20 = 10)
            assertThat(bidder.getReservedPoints()).isEqualTo(30);
        }

        @Test
        @DisplayName("Should mark old bid as not winning")
        void shouldMarkOldBidAsNotWinning() {
            // Given
            DonationAuctionBid existingBid = DonationAuctionBid.builder()
                    .id(1L)
                    .donationAuction(auction)
                    .user(bidder)
                    .bidPoints(20)
                    .isWinning(true)
                    .build();

            bidder.setReservedPoints(20);

            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 30);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(List.of(existingBid));
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                if (b.getId() == null)
                    b.setId(2L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            actions.create(dto, auction, existingBid, bidder);

            // Then
            assertThat(existingBid.getIsWinning()).isFalse();
        }
    }

    @Nested
    @DisplayName("Outbidding Tests (Different User Outbids Winner)")
    class OutbiddingTests {

        @Test
        @DisplayName("Should release previous winner reserved points when outbid")
        void shouldReleasePreviousWinnerPoints() {
            // Given - User A (previousWinner) has winning bid of 20
            User previousWinner = User.builder()
                    .id(3L)
                    .email("winner@gtu.edu.tr")
                    .donationPoints(150)
                    .reservedPoints(20) // Has 20 reserved from bid
                    .build();

            DonationAuctionBid previousWinningBid = DonationAuctionBid.builder()
                    .id(1L)
                    .donationAuction(auction)
                    .user(previousWinner)
                    .bidPoints(20)
                    .isWinning(true)
                    .build();

            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 30);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(Collections.emptyList());
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                if (b.getId() == null)
                    b.setId(2L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            actions.create(dto, auction, previousWinningBid, bidder);

            // Then - Previous winner's reserved points should be released
            assertThat(previousWinner.getReservedPoints()).isZero();
            assertThat(previousWinningBid.getIsWinning()).isFalse();
        }

        @Test
        @DisplayName("Should reserve full amount for new winner")
        void shouldReserveFullAmountForNewWinner() {
            // Given
            User previousWinner = User.builder()
                    .id(3L)
                    .email("winner@gtu.edu.tr")
                    .donationPoints(150)
                    .reservedPoints(20)
                    .build();

            DonationAuctionBid previousWinningBid = DonationAuctionBid.builder()
                    .id(1L)
                    .donationAuction(auction)
                    .user(previousWinner)
                    .bidPoints(20)
                    .isWinning(true)
                    .build();

            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 2L, 30);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 2L))
                    .thenReturn(Collections.emptyList());
            when(donationAuctionBidRepository.save(any())).thenAnswer(inv -> {
                DonationAuctionBid b = inv.getArgument(0);
                if (b.getId() == null)
                    b.setId(2L);
                return b;
            });
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(donationAuctionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When
            actions.create(dto, auction, previousWinningBid, bidder);

            // Then - New bidder should have 30 reserved
            assertThat(bidder.getReservedPoints()).isEqualTo(30);
        }
    }

    @Nested
    @DisplayName("Insufficient Points Test")
    class InsufficientPointsTests {

        @Test
        @DisplayName("Should throw when available points become negative")
        void shouldThrowWhenNegativeAvailablePoints() {
            // Given - Bidder has 50 total, already 45 reserved, tries to bid 20 more
            User poorBidder = User.builder()
                    .id(4L)
                    .email("poor@gtu.edu.tr")
                    .donationPoints(50)
                    .reservedPoints(45) // Only 5 available
                    .build();

            DonationAuctionBidCreateRequestDTO dto = new DonationAuctionBidCreateRequestDTO(1L, 4L, 20);
            when(donationAuctionBidRepository.findByDonationAuction_IdAndUser_Id(1L, 4L))
                    .thenReturn(Collections.emptyList());
            when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            // When & Then
            assertThatThrownBy(() -> actions.create(dto, auction, null, poorBidder))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("Insufficient");
        }
    }
}
