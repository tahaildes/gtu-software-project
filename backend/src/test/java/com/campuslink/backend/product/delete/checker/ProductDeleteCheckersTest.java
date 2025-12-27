package com.campuslink.backend.product.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductDeleteCheckers Tests")
class ProductDeleteCheckersTest {

        @InjectMocks
        private ProductDeleteCheckers checkers;

        private User owner;
        private User otherUser;
        private Product product;

        @BeforeEach
        void setUp() {
                owner = User.builder()
                                .id(1L)
                                .email("owner@gtu.edu.tr")
                                .build();

                otherUser = User.builder()
                                .id(2L)
                                .email("other@gtu.edu.tr")
                                .build();

                product = Product.builder()
                                .id(1L)
                                .title("Test Product")
                                .user(owner)
                                .build();
        }

        @Test
        @DisplayName("Should pass when owner deletes their own product")
        void shouldPassWhenOwnerDeletes() {
                // Given
                Long ownerId = owner.getId();

                // When & Then
                assertThatNoException().isThrownBy(() -> checkers.check(product, ownerId));
        }

        @Test
        @DisplayName("Should throw when non-owner tries to delete product")
        void shouldThrowWhenNonOwnerDeletes() {
                // Given
                Long otherUserId = otherUser.getId();

                // When & Then
                assertThatThrownBy(() -> checkers.check(product, otherUserId))
                                .isInstanceOf(BusinessException.class)
                                .hasMessageContaining("Only owner");
        }

        @Test
        @DisplayName("Should throw BusinessException when currentUserId is null")
        void shouldThrowWhenCurrentUserIdIsNull() {
                // When & Then
                assertThatThrownBy(() -> checkers.check(product, null))
                                .isInstanceOf(BusinessException.class)
                                .hasMessageContaining("Only owner");
        }

        @Test
        @DisplayName("Should throw when product is null")
        void shouldThrowWhenProductIsNull() {
                // Given
                Long ownerId = owner.getId();

                // When & Then
                assertThatThrownBy(() -> checkers.check(null, ownerId))
                                .isInstanceOf(NullPointerException.class);
        }

        @Test
        @DisplayName("Should throw when product owner is null")
        void shouldThrowWhenProductOwnerIsNull() {
                // Given
                Product productWithoutOwner = Product.builder()
                                .id(2L)
                                .title("No Owner Product")
                                .user(null)
                                .build();
                Long ownerId = owner.getId();

                // When & Then
                assertThatThrownBy(() -> checkers.check(productWithoutOwner, ownerId))
                                .isInstanceOf(NullPointerException.class);
        }
}
