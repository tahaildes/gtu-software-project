package com.campuslink.backend.product.delete.actions;

import com.campuslink.backend.media.service.MediaUploadService;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.entity.ProductImages;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductDeleteActions Tests")
class ProductDeleteActionsTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private MediaUploadService mediaUploadService;

    @InjectMocks
    private ProductDeleteActions actions;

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
                .title("Test Product")
                .user(owner)
                .build();
        product.setImages(new ArrayList<>());
    }

    @Test
    @DisplayName("Should delete product from repository")
    void shouldDeleteProductFromRepository() {
        // When
        actions.delete(product);

        // Then
        verify(productRepository, times(1)).delete(product);
    }

    @Test
    @DisplayName("Should delete images from Azure when product has images")
    void shouldDeleteImagesFromAzure() {
        // Given
        ProductImages image1 = ProductImages.builder()
                .id(1L)
                .imageUrl("https://azure.blob/image1.jpg")
                .build();
        ProductImages image2 = ProductImages.builder()
                .id(2L)
                .imageUrl("https://azure.blob/image2.jpg")
                .build();
        product.setImages(new ArrayList<>(List.of(image1, image2)));

        when(mediaUploadService.deleteImages(anyList())).thenReturn(2);

        // When
        actions.delete(product);

        // Then
        verify(mediaUploadService).deleteImages(anyList());
        verify(productRepository).delete(product);
    }

    @Test
    @DisplayName("Should handle product with no images")
    void shouldHandleProductWithNoImages() {
        // Given - product already has empty images list

        // When
        actions.delete(product);

        // Then
        verify(mediaUploadService, never()).deleteImages(anyList());
        verify(productRepository).delete(product);
    }

    @Test
    @DisplayName("Should handle product with null images")
    void shouldHandleProductWithNullImages() {
        // Given
        product.setImages(null);

        // When
        actions.delete(product);

        // Then
        verify(mediaUploadService, never()).deleteImages(anyList());
        verify(productRepository).delete(product);
    }

    @Test
    @DisplayName("Should skip blank image URLs")
    void shouldSkipBlankImageUrls() {
        // Given
        ProductImages validImage = ProductImages.builder()
                .id(1L)
                .imageUrl("https://azure.blob/valid.jpg")
                .build();
        ProductImages blankImage = ProductImages.builder()
                .id(2L)
                .imageUrl("   ") // Blank
                .build();
        ProductImages nullImage = ProductImages.builder()
                .id(3L)
                .imageUrl(null)
                .build();
        product.setImages(new ArrayList<>(List.of(validImage, blankImage, nullImage)));

        when(mediaUploadService.deleteImages(anyList())).thenReturn(1);

        // When
        actions.delete(product);

        // Then
        verify(mediaUploadService).deleteImages(List.of("https://azure.blob/valid.jpg"));
    }
}
