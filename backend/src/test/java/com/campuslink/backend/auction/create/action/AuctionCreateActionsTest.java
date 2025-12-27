package com.campuslink.backend.auction.create.action;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuctionCreateActions Tests")
class AuctionCreateActionsTest {

    @Mock
    private AuctionRepository auctionRepository;

    @InjectMocks
    private AuctionCreateActions actions;

    private Product product;
    private User owner;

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
    }

    @Test
    @DisplayName("Should create auction with ACTIVE status")
    void shouldCreateAuctionWithActiveStatus() {
        // Given
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(3);
        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                1L, // productId
                BigDecimal.valueOf(100), // startingPrice
                BigDecimal.valueOf(10), // minimumBidIncrement
                startTime,
                endTime);
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> {
            Auction auction = inv.getArgument(0);
            auction.setId(1L);
            return auction;
        });

        // When
        Auction result = actions.create(dto, product);

        // Then
        assertThat(result.getStatus()).isEqualTo(AuctionStatus.ACTIVE);
    }

    @Test
    @DisplayName("Should set current price to starting price")
    void shouldSetCurrentPriceToStartingPrice() {
        // Given
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(3);
        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                1L,
                BigDecimal.valueOf(150),
                BigDecimal.valueOf(10),
                startTime,
                endTime);
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> {
            Auction auction = inv.getArgument(0);
            auction.setId(1L);
            return auction;
        });

        // When
        Auction result = actions.create(dto, product);

        // Then
        assertThat(result.getCurrentPrice()).isEqualByComparingTo(BigDecimal.valueOf(150));
        assertThat(result.getStartingPrice()).isEqualByComparingTo(BigDecimal.valueOf(150));
    }

    @Test
    @DisplayName("Should initialize total bid count to zero")
    void shouldInitializeTotalBidCountToZero() {
        // Given
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(3);
        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                1L,
                BigDecimal.valueOf(100),
                BigDecimal.valueOf(10),
                startTime,
                endTime);
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> {
            Auction auction = inv.getArgument(0);
            auction.setId(1L);
            return auction;
        });

        // When
        Auction result = actions.create(dto, product);

        // Then
        assertThat(result.getTotalBidCount()).isEqualTo(0);
    }

    @Test
    @DisplayName("Should save auction with correct product and times")
    void shouldSaveAuctionWithCorrectProductAndTimes() {
        // Given
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(5);
        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                1L,
                BigDecimal.valueOf(100),
                BigDecimal.valueOf(15),
                startTime,
                endTime);
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> {
            Auction auction = inv.getArgument(0);
            auction.setId(1L);
            return auction;
        });

        // When
        actions.create(dto, product);

        // Then
        ArgumentCaptor<Auction> auctionCaptor = ArgumentCaptor.forClass(Auction.class);
        verify(auctionRepository).save(auctionCaptor.capture());

        Auction savedAuction = auctionCaptor.getValue();
        assertThat(savedAuction.getProduct()).isEqualTo(product);
        assertThat(savedAuction.getStartTime()).isEqualTo(startTime);
        assertThat(savedAuction.getEndTime()).isEqualTo(endTime);
        assertThat(savedAuction.getMinimumBidIncrement()).isEqualByComparingTo(BigDecimal.valueOf(15));
    }
}
