package com.campuslink.backend.user.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserDeleteCheckers Tests")
class UserDeleteCheckersTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private UserDeleteCheckers checkers;

    private User user;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("user@gtu.edu.tr")
                .firstName("John")
                .lastName("Doe")
                .build();
    }

    @Nested
    @DisplayName("Active Products Check")
    class ActiveProductsTests {

        @Test
        @DisplayName("Should throw when user has active products")
        void shouldThrowWhenUserHasActiveProducts() {
            // Given
            when(productRepository.existsByUserAndStatus(user, ProductStatus.ACTIVE))
                    .thenReturn(true);

            // When & Then
            assertThatThrownBy(() -> checkers.check(user))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("cannot be deleted")
                    .hasMessageContaining("active products");

            verify(productRepository).existsByUserAndStatus(user, ProductStatus.ACTIVE);
        }

        @Test
        @DisplayName("Should pass when user has no active products")
        void shouldPassWhenUserHasNoActiveProducts() {
            // Given
            when(productRepository.existsByUserAndStatus(user, ProductStatus.ACTIVE))
                    .thenReturn(false);

            // When & Then
            assertThatNoException().isThrownBy(() -> checkers.check(user));

            verify(productRepository).existsByUserAndStatus(user, ProductStatus.ACTIVE);
        }
    }

    @Nested
    @DisplayName("Null and Edge Cases")
    class EdgeCaseTests {

        @Test
        @DisplayName("Should call repository even if user is null")
        void shouldCallRepositoryWithNullUser() {
            // Given - repository returns false for null user (mocked behavior)
            when(productRepository.existsByUserAndStatus(null, ProductStatus.ACTIVE))
                    .thenReturn(false);

            // When
            checkers.check(null);

            // Then - verify repository was called with null
            verify(productRepository).existsByUserAndStatus(null, ProductStatus.ACTIVE);
        }

        @Test
        @DisplayName("Should handle repository returning false correctly")
        void shouldHandleRepositoryFalseCorrectly() {
            // Given
            when(productRepository.existsByUserAndStatus(user, ProductStatus.ACTIVE))
                    .thenReturn(false);

            // When & Then
            assertThatNoException().isThrownBy(() -> checkers.check(user));
        }
    }

    @Nested
    @DisplayName("Repository Interaction")
    class RepositoryInteractionTests {

        @Test
        @DisplayName("Should call repository with correct parameters")
        void shouldCallRepositoryWithCorrectParameters() {
            // Given
            when(productRepository.existsByUserAndStatus(user, ProductStatus.ACTIVE))
                    .thenReturn(false);

            // When
            checkers.check(user);

            // Then
            verify(productRepository, times(1)).existsByUserAndStatus(user, ProductStatus.ACTIVE);
        }

        @Test
        @DisplayName("Should only check ACTIVE status")
        void shouldOnlyCheckActiveStatus() {
            // Given
            when(productRepository.existsByUserAndStatus(user, ProductStatus.ACTIVE))
                    .thenReturn(false);

            // When
            checkers.check(user);

            // Then
            verify(productRepository).existsByUserAndStatus(user, ProductStatus.ACTIVE);
            verify(productRepository, never()).existsByUserAndStatus(user, ProductStatus.PASSIVE);
            verify(productRepository, never()).existsByUserAndStatus(user, ProductStatus.SOLD);
        }
    }
}
