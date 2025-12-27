package com.campuslink.backend.product.create.action;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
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
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ProductCreateActions Tests")
class ProductCreateActionsTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductCreateActions actions;

    private User user;
    private Category category;
    private Subcategory subcategory;
    private ProductCreateRequestDTO dto;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("seller@gtu.edu.tr")
                .build();

        category = Category.builder()
                .id(1L)
                .name("Electronics")
                .build();

        subcategory = Subcategory.builder()
                .id(1L)
                .name("Phones")
                .category(category)
                .build();

        // ProductCreateRequestDTO fields:
        // userId, categoryId, subcategoryId, title, description, price, isFree,
        // isNegotiable,
        // productCondition, imageUrls, meetingLocation, deliveryMethod, listingType,
        // auctionStartingPrice, auctionDurationDays, auctionMinimumBidIncrement,
        // donationStartingPoints, donationDurationDays
        dto = new ProductCreateRequestDTO(
                1L, // userId
                1L, // categoryId
                1L, // subcategoryId
                "iPhone 13", // title
                "Like new iPhone 13", // description
                BigDecimal.valueOf(5000), // price
                false, // isFree
                true, // isNegotiable
                ProductCondition.LIKE_NEW, // productCondition
                List.of("image1.jpg"), // imageUrls
                "Campus Center", // meetingLocation
                "IN_PERSON", // deliveryMethod
                "SALE", // listingType
                null, // auctionStartingPrice
                null, // auctionDurationDays
                null, // auctionMinimumBidIncrement
                null, // donationStartingPoints
                null // donationDurationDays
        );
    }

    @Test
    @DisplayName("Should create product with ACTIVE status")
    void shouldCreateProductWithActiveStatus() {
        // Given
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        // When
        Product result = actions.create(dto, user, category, subcategory);

        // Then
        assertThat(result.getStatus()).isEqualTo(ProductStatus.ACTIVE);
    }

    @Test
    @DisplayName("Should initialize view count to zero")
    void shouldInitializeViewCountToZero() {
        // Given
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        // When
        Product result = actions.create(dto, user, category, subcategory);

        // Then
        assertThat(result.getViewCount()).isZero();
    }

    @Test
    @DisplayName("Should initialize favorite count to zero")
    void shouldInitializeFavoriteCountToZero() {
        // Given
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        // When
        Product result = actions.create(dto, user, category, subcategory);

        // Then
        assertThat(result.getFavoriteCount()).isZero();
    }

    @Test
    @DisplayName("Should set isSold to false")
    void shouldSetIsSoldToFalse() {
        // Given
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        // When
        Product result = actions.create(dto, user, category, subcategory);

        // Then
        assertThat(result.getIsSold()).isFalse();
    }

    @Test
    @DisplayName("Should set all DTO fields correctly")
    void shouldSetAllDtoFieldsCorrectly() {
        // Given
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        // When
        Product result = actions.create(dto, user, category, subcategory);

        // Then
        assertThat(result.getTitle()).isEqualTo("iPhone 13");
        assertThat(result.getDescription()).isEqualTo("Like new iPhone 13");
        assertThat(result.getPrice()).isEqualByComparingTo(BigDecimal.valueOf(5000));
        assertThat(result.getIsFree()).isFalse();
        assertThat(result.getIsNegotiable()).isTrue();
        assertThat(result.getConditionStatus()).isEqualTo(ProductCondition.LIKE_NEW);
        assertThat(result.getMeetingLocation()).isEqualTo("Campus Center");
        assertThat(result.getDeliveryMethod()).isEqualTo("IN_PERSON");
    }

    @Test
    @DisplayName("Should save product with correct user and category")
    void shouldSaveProductWithCorrectUserAndCategory() {
        // Given
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        // When
        actions.create(dto, user, category, subcategory);

        // Then
        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());

        Product savedProduct = productCaptor.getValue();
        assertThat(savedProduct.getUser()).isEqualTo(user);
        assertThat(savedProduct.getCategory()).isEqualTo(category);
        assertThat(savedProduct.getSubcategory()).isEqualTo(subcategory);
    }
}
