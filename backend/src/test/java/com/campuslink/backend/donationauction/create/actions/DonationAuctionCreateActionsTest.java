package com.campuslink.backend.donationauction.create.actions;

import com.campuslink.backend.donationauction.dto.request.DonationAuctionCreateRequestDTO;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import com.campuslink.backend.donationauction.repository.DonationAuctionRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("DonationAuctionCreateActions Tests")
class DonationAuctionCreateActionsTest {

    @Mock
    private DonationAuctionRepository donationAuctionRepository;

    @InjectMocks
    private DonationAuctionCreateActions actions;

    private Product product;
    private User owner;
    private DonationAuctionCreateRequestDTO dto;

    @BeforeEach
    void setUp() {
        owner = User.builder()
                .id(1L)
                .email("owner@gtu.edu.tr")
                .build();

        product = Product.builder()
                .id(1L)
                .user(owner)
                .title("Test Product")
                .build();

        dto = new DonationAuctionCreateRequestDTO(
                1L, // productId
                100, // startingPoints
                10, // minimumBidIncrement
                7 // durationDays
        );

        when(donationAuctionRepository.save(any(DonationAuction.class)))
                .thenAnswer(inv -> {
                    DonationAuction auction = inv.getArgument(0);
                    auction.setId(1L);
                    return auction;
                });
    }

    @Test
    @DisplayName("Should create donation auction with correct starting points")
    void shouldSetCorrectStartingPoints() {
        // When
        DonationAuction result = actions.create(dto, product);

        // Then
        assertThat(result.getStartingPoints()).isEqualTo(100);
        assertThat(result.getCurrentPoints()).isEqualTo(100);
    }

    @Test
    @DisplayName("Should set minimum bid increment correctly")
    void shouldSetMinimumBidIncrement() {
        // When
        DonationAuction result = actions.create(dto, product);

        // Then
        assertThat(result.getMinimumBidIncrement()).isEqualTo(10);
    }

    @Test
    @DisplayName("Should calculate end time correctly based on duration")
    void shouldCalculateEndTimeCorrectly() {
        // When
        LocalDateTime beforeCreate = LocalDateTime.now();
        DonationAuction result = actions.create(dto, product);
        LocalDateTime afterCreate = LocalDateTime.now();

        // Then
        LocalDateTime expectedEndTime = beforeCreate.plusDays(7);
        assertThat(result.getEndTime())
                .isAfter(expectedEndTime.minusMinutes(1))
                .isBefore(afterCreate.plusDays(7).plusMinutes(1));
    }

    @Test
    @DisplayName("Should set start time to current time")
    void shouldSetStartTimeToCurrent() {
        // When
        LocalDateTime beforeCreate = LocalDateTime.now();
        DonationAuction result = actions.create(dto, product);
        LocalDateTime afterCreate = LocalDateTime.now();

        // Then
        assertThat(result.getStartTime())
                .isAfterOrEqualTo(beforeCreate)
                .isBeforeOrEqualTo(afterCreate);
    }

    @Test
    @DisplayName("Should set initial status to ACTIVE")
    void shouldSetStatusToActive() {
        // When
        DonationAuction result = actions.create(dto, product);

        // Then
        assertThat(result.getStatus()).isEqualTo(DonationAuctionStatus.ACTIVE);
    }

    @Test
    @DisplayName("Should initialize total bid count to zero")
    void shouldInitializeTotalBidCountToZero() {
        // When
        DonationAuction result = actions.create(dto, product);

        // Then
        assertThat(result.getTotalBidCount()).isZero();
    }

    @Test
    @DisplayName("Should associate auction with product")
    void shouldAssociateWithProduct() {
        // When
        DonationAuction result = actions.create(dto, product);

        // Then
        assertThat(result.getProduct()).isEqualTo(product);
    }

    @Test
    @DisplayName("Should call repository save")
    void shouldCallRepositorySave() {
        // When
        actions.create(dto, product);

        // Then
        verify(donationAuctionRepository, times(1)).save(any(DonationAuction.class));
    }

    @Test
    @DisplayName("Should return saved auction with ID")
    void shouldReturnSavedAuctionWithId() {
        // When
        DonationAuction result = actions.create(dto, product);

        // Then
        assertThat(result.getId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("Should handle different duration values")
    void shouldHandleDifferentDurations() {
        // Given
        DonationAuctionCreateRequestDTO dto30Days = new DonationAuctionCreateRequestDTO(
                1L, 100, 10, 30);

        // When
        LocalDateTime before = LocalDateTime.now();
        DonationAuction result = actions.create(dto30Days, product);
        LocalDateTime after = LocalDateTime.now();

        // Then
        LocalDateTime expectedEnd = before.plusDays(30);
        assertThat(result.getEndTime())
                .isAfter(expectedEnd.minusMinutes(1))
                .isBefore(after.plusDays(30).plusMinutes(1));
    }
}
