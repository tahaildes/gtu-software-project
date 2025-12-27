package com.campuslink.backend.product.delete.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.delete.actions.ProductDeleteActions;
import com.campuslink.backend.product.delete.checker.ProductDeleteCheckers;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductDeleteService Tests")
class ProductDeleteServiceTest {

    @Mock
    private ProductDeleteActions productDeleteActions;

    @Mock
    private ProductDeleteCheckers productDeleteCheckers;

    @InjectMocks
    private ProductDeleteService productDeleteService;

    private Product product;
    private User owner;
    private User otherUser;
    private Long ownerId;
    private Long otherUserId;

    @BeforeEach
    void setUp() {
        owner = User.builder()
                .id(1L)
                .email("owner@gtu.edu.tr")
                .build();
        ownerId = owner.getId();

        otherUser = User.builder()
                .id(2L)
                .email("other@gtu.edu.tr")
                .build();
        otherUserId = otherUser.getId();

        product = Product.builder()
                .id(1L)
                .title("Test Product")
                .user(owner)
                .build();
    }

    @Test
    @DisplayName("Should delete product successfully when owner deletes")
    void shouldDeleteProductSuccessfully() {
        // When
        RestResponse<Void> response = productDeleteService.deleteProduct(product, ownerId);

        // Then
        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getMessage()).isEqualTo("Product deleted successfully.");
        verify(productDeleteCheckers).check(product, ownerId);
        verify(productDeleteActions).delete(product);
    }

    @Test
    @DisplayName("Should throw exception when non-owner tries to delete")
    void shouldThrowWhenNonOwnerDeletes() {
        // Given
        doThrow(new BusinessException("Only owner user can delete products."))
                .when(productDeleteCheckers).check(product, otherUserId);

        // When & Then
        assertThatThrownBy(() -> productDeleteService.deleteProduct(product, otherUserId))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Only owner");
        verify(productDeleteActions, never()).delete(any());
    }

    @Test
    @DisplayName("Should call checker before deleting")
    void shouldCallCheckerBeforeDeleting() {
        // When
        productDeleteService.deleteProduct(product, ownerId);

        // Then
        var inOrder = inOrder(productDeleteCheckers, productDeleteActions);
        inOrder.verify(productDeleteCheckers).check(product, ownerId);
        inOrder.verify(productDeleteActions).delete(product);
    }

    @Test
    @DisplayName("Should pass correct currentUserId to checker")
    void shouldPassCorrectCurrentUserIdToChecker() {
        // When
        productDeleteService.deleteProduct(product, ownerId);

        // Then
        verify(productDeleteCheckers).check(product, ownerId);
    }
}
