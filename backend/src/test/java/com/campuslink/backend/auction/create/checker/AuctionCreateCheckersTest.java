package com.campuslink.backend.auction.create.checker;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.repository.AuctionRepository;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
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
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuctionCreateCheckers Tests")
class AuctionCreateCheckersTest {

        @Mock
        private AuctionRepository auctionRepository;

        @InjectMocks
        private AuctionCreateCheckers checkers;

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

        @Nested
        @DisplayName("Product Uniqueness Check")
        class ProductUniquenessTests {

                @Test
                @DisplayName("Should throw when product already has an auction")
                void shouldThrowWhenProductAlreadyHasAuction() {
                        // Given
                        when(auctionRepository.existsByProduct(product)).thenReturn(true);

                        // When & Then
                        assertThatThrownBy(() -> checkers.checkProductIdUniqueness(product))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("zaten mevcut");
                }

                @Test
                @DisplayName("Should pass when product has no auction")
                void shouldPassWhenProductHasNoAuction() {
                        // Given
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkProductIdUniqueness(product));
                }
        }

        @Nested
        @DisplayName("Time Validation Tests")
        class TimeValidationTests {

                @Test
                @DisplayName("Should throw when end time is before start time")
                void shouldThrowWhenEndTimeBeforeStartTime() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        LocalDateTime endTime = startTime.minusHours(1); // End before start
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L, // productId
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        endTime);
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto, product))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("sonra olmalı");
                }

                @Test
                @DisplayName("Should throw when end time equals start time")
                void shouldThrowWhenEndTimeEqualsStartTime() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L,
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        startTime // Same as start
                        );
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto, product))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("sonra olmalı");
                }
        }

        @Nested
        @DisplayName("Duration Validation Tests")
        class DurationValidationTests {

                @Test
                @DisplayName("Should throw when duration is less than 1 day")
                void shouldThrowWhenDurationLessThan1Day() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        LocalDateTime endTime = startTime.plusHours(12); // Less than 1 day
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L,
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        endTime);
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto, product))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("en az");
                }

                @Test
                @DisplayName("Should throw when duration is more than 7 days")
                void shouldThrowWhenDurationMoreThan7Days() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        LocalDateTime endTime = startTime.plusDays(10); // More than 7 days
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L,
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        endTime);
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatThrownBy(() -> checkers.check(dto, product))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("en fazla");
                }
        }

        @Nested
        @DisplayName("Full Check Integration")
        class FullCheckTests {

                @Test
                @DisplayName("Should pass all checks for valid auction")
                void shouldPassForValidAuction() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        LocalDateTime endTime = startTime.plusDays(3); // Valid: 3 days
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L,
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        endTime);
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.check(dto, product));
                }

                @Test
                @DisplayName("Should pass for exactly 1 day duration")
                void shouldPassForExactly1DayDuration() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        LocalDateTime endTime = startTime.plusDays(1).plusMinutes(1); // Just over 1 day
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L,
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        endTime);
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.check(dto, product));
                }

                @Test
                @DisplayName("Should pass for exactly 7 days duration")
                void shouldPassForExactly7DaysDuration() {
                        // Given
                        LocalDateTime startTime = LocalDateTime.now();
                        LocalDateTime endTime = startTime.plusDays(7); // Exactly 7 days
                        AuctionCreateRequestDTO dto = new AuctionCreateRequestDTO(
                                        1L,
                                        BigDecimal.valueOf(100),
                                        BigDecimal.valueOf(10),
                                        startTime,
                                        endTime);
                        when(auctionRepository.existsByProduct(product)).thenReturn(false);

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.check(dto, product));
                }
        }
}
