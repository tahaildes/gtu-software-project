package com.campuslink.backend.product.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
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
        private User adminUser;
        private Product product;

        @BeforeEach
        void setUp() {
                owner = User.builder()
                                .id(1L)
                                .email("owner@gtu.edu.tr")
                                .role(UserRole.USER)
                                .build();

                otherUser = User.builder()
                                .id(2L)
                                .email("other@gtu.edu.tr")
                                .role(UserRole.USER)
                                .build();

                adminUser = User.builder()
                                .id(3L)
                                .email("admin@gtu.edu.tr")
                                .role(UserRole.ADMIN)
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
                // When & Then
                assertThatNoException().isThrownBy(() -> checkers.check(product, owner));
        }

        @Test
        @DisplayName("Should pass when admin deletes any product")
        void shouldPassWhenAdminDeletes() {
                // When & Then
                assertThatNoException().isThrownBy(() -> checkers.check(product, adminUser));
        }

        @Test
        @DisplayName("Should throw when non-owner non-admin tries to delete product")
        void shouldThrowWhenNonOwnerDeletes() {
                // When & Then
                assertThatThrownBy(() -> checkers.check(product, otherUser))
                                .isInstanceOf(BusinessException.class)
                                .hasMessageContaining("Only owner or admin");
        }

        @Test
        @DisplayName("Should throw when currentUser is null")
        void shouldThrowWhenCurrentUserIsNull() {
                // When & Then
                assertThatThrownBy(() -> checkers.check(product, null))
                                .isInstanceOf(NullPointerException.class);
        }

        @Test
        @DisplayName("Should throw when product is null")
        void shouldThrowWhenProductIsNull() {
                // When & Then
                assertThatThrownBy(() -> checkers.check(null, owner))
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

                // When & Then
                assertThatThrownBy(() -> checkers.check(productWithoutOwner, owner))
                                .isInstanceOf(NullPointerException.class);
        }
}
