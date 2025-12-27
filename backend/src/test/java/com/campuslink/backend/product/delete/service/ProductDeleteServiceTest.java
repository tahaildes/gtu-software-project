package com.campuslink.backend.product.delete.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.delete.actions.ProductDeleteActions;
import com.campuslink.backend.product.delete.checker.ProductDeleteCheckers;
import com.campuslink.backend.product.entity.Product;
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

    @BeforeEach
    void setUp() {
        product = Product.builder()
                .id(1L)
                .title("Test Product")
                .build();
    }

    @Test
    @DisplayName("Should delete product successfully when checks pass")
    void shouldDeleteProductSuccessfully() {
        // Given - no exception from checkers

        // When
        RestResponse<Void> response = productDeleteService.deleteProduct(product);

        // Then
        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getMessage()).isEqualTo("Product deleted successfully.");
        verify(productDeleteCheckers).check(product);
        verify(productDeleteActions).delete(product);
    }

    @Test
    @DisplayName("Should throw exception when check fails")
    void shouldThrowWhenCheckFails() {
        // Given
        doThrow(new BusinessException("Product cannot be deleted"))
                .when(productDeleteCheckers).check(product);

        // When & Then
        assertThatThrownBy(() -> productDeleteService.deleteProduct(product))
                .isInstanceOf(BusinessException.class);
        verify(productDeleteActions, never()).delete(any());
    }

    @Test
    @DisplayName("Should call checker before deleting")
    void shouldCallCheckerBeforeDeleting() {
        // When
        productDeleteService.deleteProduct(product);

        // Then
        var inOrder = inOrder(productDeleteCheckers, productDeleteActions);
        inOrder.verify(productDeleteCheckers).check(product);
        inOrder.verify(productDeleteActions).delete(product);
    }
}
