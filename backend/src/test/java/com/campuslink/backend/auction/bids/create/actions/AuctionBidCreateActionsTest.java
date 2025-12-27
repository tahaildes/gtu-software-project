package com.campuslink.backend.auction.bids.create.actions;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.bids.repository.AuctionBidRepository;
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
@DisplayName("AuctionBidCreateActions Tests")
class AuctionBidCreateActionsTest {

    @Mock
    private AuctionRepository auctionRepository;

    @Mock
    private AuctionBidRepository auctionBidRepository;

    @InjectMocks
    private AuctionBidCreateActions actions;

    private Auction auction;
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

        auction = Auction.builder()
                .id(1L)
                .product(product)
                .status(AuctionStatus.ACTIVE)
                .startingPrice(BigDecimal.valueOf(100))
                .currentPrice(BigDecimal.valueOf(100))
                .minimumBidIncrement(BigDecimal.valueOf(10))
                .totalBidCount(0)
                .endTime(LocalDateTime.now().plusDays(3))
                .build();
    }

    @Test
    @DisplayName("Should create bid and update auction current price")
    void shouldCreateBidAndUpdateCurrentPrice() {
        // Given
        AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));
        when(auctionBidRepository.save(any(AuctionBid.class))).thenAnswer(inv -> {
            AuctionBid bid = inv.getArgument(0);
            bid.setId(1L);
            return bid;
        });
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> inv.getArgument(0));

        // When
        actions.create(dto, auction, null, bidder);

        // Then
        assertThat(auction.getCurrentPrice()).isEqualByComparingTo(BigDecimal.valueOf(150));
    }

    @Test
    @DisplayName("Should increment total bid count")
    void shouldIncrementTotalBidCount() {
        // Given
        AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));
        when(auctionBidRepository.save(any(AuctionBid.class))).thenAnswer(inv -> {
            AuctionBid bid = inv.getArgument(0);
            bid.setId(1L);
            return bid;
        });
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> inv.getArgument(0));

        // When
        actions.create(dto, auction, null, bidder);

        // Then
        assertThat(auction.getTotalBidCount()).isEqualTo(1);
    }

    @Test
    @DisplayName("Should mark new bid as winning")
    void shouldMarkNewBidAsWinning() {
        // Given
        AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));
        when(auctionBidRepository.save(any(AuctionBid.class))).thenAnswer(inv -> {
            AuctionBid bid = inv.getArgument(0);
            bid.setId(1L);
            return bid;
        });
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> inv.getArgument(0));

        // When
        AuctionBid result = actions.create(dto, auction, null, bidder);

        // Then
        assertThat(result.getIsWinning()).isTrue();
    }

    @Test
    @DisplayName("Should mark previous winning bid as not winning")
    void shouldMarkPreviousBidAsNotWinning() {
        // Given
        AuctionBid previousWinningBid = AuctionBid.builder()
                .id(1L)
                .auction(auction)
                .user(User.builder().id(3L).build())
                .bidAmount(BigDecimal.valueOf(120))
                .isWinning(true)
                .build();

        AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));
        when(auctionBidRepository.save(any(AuctionBid.class))).thenAnswer(inv -> {
            AuctionBid bid = inv.getArgument(0);
            if (bid.getId() == null)
                bid.setId(2L);
            return bid;
        });
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> inv.getArgument(0));

        // When
        actions.create(dto, auction, previousWinningBid, bidder);

        // Then
        assertThat(previousWinningBid.getIsWinning()).isFalse();
        verify(auctionBidRepository, times(2)).save(any(AuctionBid.class));
    }

    @Test
    @DisplayName("Should save bid with correct user and auction")
    void shouldSaveBidWithCorrectUserAndAuction() {
        // Given
        AuctionBidCreateRequestDTO dto = new AuctionBidCreateRequestDTO(1L, 2L, BigDecimal.valueOf(150));
        when(auctionBidRepository.save(any(AuctionBid.class))).thenAnswer(inv -> {
            AuctionBid bid = inv.getArgument(0);
            bid.setId(1L);
            return bid;
        });
        when(auctionRepository.save(any(Auction.class))).thenAnswer(inv -> inv.getArgument(0));

        // When
        actions.create(dto, auction, null, bidder);

        // Then
        ArgumentCaptor<AuctionBid> bidCaptor = ArgumentCaptor.forClass(AuctionBid.class);
        verify(auctionBidRepository).save(bidCaptor.capture());

        AuctionBid savedBid = bidCaptor.getValue();
        assertThat(savedBid.getUser()).isEqualTo(bidder);
        assertThat(savedBid.getAuction()).isEqualTo(auction);
        assertThat(savedBid.getBidAmount()).isEqualByComparingTo(BigDecimal.valueOf(150));
    }
}
