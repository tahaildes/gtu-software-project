package com.campuslink.backend.product.create.action;

import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.entity.ProductImages;
import com.campuslink.backend.product.repository.ProductImagesRepository;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductCreateImageActions Tests")
class ProductCreateImageActionsTest {

    @Mock
    private ProductImagesRepository productImagesRepository;

    @InjectMocks
    private ProductCreateImageActions actions;

    @Captor
    private ArgumentCaptor<List<ProductImages>> imagesCaptor;

    private Product product;

    @BeforeEach
    void setUp() {
        User owner = User.builder()
                .id(1L)
                .email("owner@gtu.edu.tr")
                .build();

        product = Product.builder()
                .id(1L)
                .user(owner)
                .title("Test Product")
                .build();

        lenient().when(productImagesRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    @DisplayName("Should create images for all URLs")
    void shouldCreateImagesForAllUrls() {
        // Given
        List<String> imageUrls = Arrays.asList("url1.jpg", "url2.jpg", "url3.jpg");

        // When
        List<ProductImages> result = actions.createImages(product, imageUrls);

        // Then
        assertThat(result).hasSize(3);
        verify(productImagesRepository).saveAll(anyList());
    }

    @Test
    @DisplayName("Should set first image as main")
    void shouldSetFirstImageAsMain() {
        // Given
        List<String> imageUrls = Arrays.asList("url1.jpg", "url2.jpg", "url3.jpg");

        // When
        List<ProductImages> result = actions.createImages(product, imageUrls);

        // Then
        assertThat(result.get(0).getIsMain()).isTrue();
        assertThat(result.get(1).getIsMain()).isFalse();
        assertThat(result.get(2).getIsMain()).isFalse();
    }

    @Test
    @DisplayName("Should set correct order indices")
    void shouldSetCorrectOrderIndices() {
        // Given
        List<String> imageUrls = Arrays.asList("url1.jpg", "url2.jpg", "url3.jpg");

        // When
        List<ProductImages> result = actions.createImages(product, imageUrls);

        // Then
        assertThat(result.get(0).getOrderIndex()).isZero();
        assertThat(result.get(1).getOrderIndex()).isEqualTo(1);
        assertThat(result.get(2).getOrderIndex()).isEqualTo(2);
    }

    @Test
    @DisplayName("Should set correct image URLs")
    void shouldSetCorrectImageUrls() {
        // Given
        List<String> imageUrls = Arrays.asList("url1.jpg", "url2.jpg");

        // When
        List<ProductImages> result = actions.createImages(product, imageUrls);

        // Then
        assertThat(result.get(0).getImageUrl()).isEqualTo("url1.jpg");
        assertThat(result.get(1).getImageUrl()).isEqualTo("url2.jpg");
    }

    @Test
    @DisplayName("Should associate all images with product")
    void shouldAssociateAllImagesWithProduct() {
        // Given
        List<String> imageUrls = Arrays.asList("url1.jpg", "url2.jpg");

        // When
        List<ProductImages> result = actions.createImages(product, imageUrls);

        // Then
        assertThat(result)
                .isNotEmpty()
                .allMatch(img -> img.getProduct().equals(product));
    }

    @Test
    @DisplayName("Should return empty list when imageUrls is null")
    void shouldReturnEmptyListWhenImageUrlsIsNull() {
        // When
        List<ProductImages> result = actions.createImages(product, null);

        // Then
        assertThat(result).isEmpty();
        verify(productImagesRepository, never()).saveAll(anyList());
    }

    @Test
    @DisplayName("Should return empty list when imageUrls is empty")
    void shouldReturnEmptyListWhenImageUrlsIsEmpty() {
        // When
        List<ProductImages> result = actions.createImages(product, Collections.emptyList());

        // Then
        assertThat(result).isEmpty();
        verify(productImagesRepository, never()).saveAll(anyList());
    }

    @Test
    @DisplayName("Should handle single image correctly")
    void shouldHandleSingleImageCorrectly() {
        // Given
        List<String> imageUrls = Collections.singletonList("url1.jpg");

        // When
        List<ProductImages> result = actions.createImages(product, imageUrls);

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getIsMain()).isTrue();
        assertThat(result.get(0).getOrderIndex()).isZero();
        assertThat(result.get(0).getImageUrl()).isEqualTo("url1.jpg");
    }

    @Test
    @DisplayName("Should call repository saveAll with correct images")
    void shouldCallRepositorySaveAllWithCorrectImages() {
        // Given
        List<String> imageUrls = Arrays.asList("url1.jpg", "url2.jpg");

        // When
        actions.createImages(product, imageUrls);

        // Then
        verify(productImagesRepository).saveAll(imagesCaptor.capture());

        List<ProductImages> savedImages = imagesCaptor.getValue();
        assertThat(savedImages).hasSize(2);
        assertThat(savedImages.get(0).getProduct()).isEqualTo(product);
        assertThat(savedImages.get(1).getProduct()).isEqualTo(product);
    }
}
