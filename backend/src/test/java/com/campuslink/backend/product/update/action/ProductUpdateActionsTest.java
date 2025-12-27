package com.campuslink.backend.product.update.action;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductCondition;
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
@DisplayName("ProductUpdateActions Tests")
class ProductUpdateActionsTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductUpdateActions actions;

    private Product product;
    private User owner;
    private Category category;
    private Subcategory subcategory;
    private ProductUpdateRequestDTO dto;

    @BeforeEach
    void setUp() {
        owner = User.builder()
                .id(1L)
                .email("owner@gtu.edu.tr")
                .build();

        category = Category.builder()
                .id(1L)
                .name("Electronics")
                .build();

        subcategory = Subcategory.builder()
                .id(1L)
                .name("Laptops")
                .category(category)
                .build();

        product = Product.builder()
                .id(1L)
                .user(owner)
                .title("Old Title")
                .description("Old Description")
                .price(BigDecimal.valueOf(50))
                .isFree(false)
                .isNegotiable(false)
                .conditionStatus(ProductCondition.USED)
                .meetingLocation("Old Location")
                .deliveryMethod("Old Method")
                .build();

        dto = new ProductUpdateRequestDTO(
                1L, 1L, 1L, 1L,
                "Updated Title",
                "Updated Description",
                BigDecimal.valueOf(150),
                true, true,
                ProductCondition.LIKE_NEW,
                "New Location", "New Method",
                List.of(),
                "SALE",
                null, null, null, null, null);

        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    @DisplayName("Should update category and subcategory")
    void shouldUpdateCategoryAndSubcategory() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        assertThat(product.getCategory()).isEqualTo(category);
        assertThat(product.getSubcategory()).isEqualTo(subcategory);
    }

    @Test
    @DisplayName("Should update all text fields")
    void shouldUpdateAllTextFields() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        assertThat(product.getTitle()).isEqualTo("Updated Title");
        assertThat(product.getDescription()).isEqualTo("Updated Description");
        assertThat(product.getMeetingLocation()).isEqualTo("New Location");
        assertThat(product.getDeliveryMethod()).isEqualTo("New Method");
    }

    @Test
    @DisplayName("Should update price correctly")
    void shouldUpdatePrice() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        assertThat(product.getPrice()).isEqualByComparingTo(BigDecimal.valueOf(150));
    }

    @Test
    @DisplayName("Should update boolean flags")
    void shouldUpdateBooleanFlags() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        assertThat(product.getIsFree()).isTrue();
        assertThat(product.getIsNegotiable()).isTrue();
    }

    @Test
    @DisplayName("Should update product condition")
    void shouldUpdateProductCondition() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        assertThat(product.getConditionStatus()).isEqualTo(ProductCondition.LIKE_NEW);
    }

    @Test
    @DisplayName("Should call repository save")
    void shouldCallRepositorySave() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        verify(productRepository, times(1)).save(product);
    }

    @Test
    @DisplayName("Should return updated product")
    void shouldReturnUpdatedProduct() {
        // When
        Product result = actions.update(dto, product, category, subcategory);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getTitle()).isEqualTo("Updated Title");
        assertThat(result.getPrice()).isEqualByComparingTo(BigDecimal.valueOf(150));
    }

    @Test
    @DisplayName("Should save product with all updates applied")
    void shouldSaveProductWithAllUpdatesApplied() {
        // When
        actions.update(dto, product, category, subcategory);

        // Then
        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());

        Product savedProduct = productCaptor.getValue();
        assertThat(savedProduct.getTitle()).isEqualTo("Updated Title");
        assertThat(savedProduct.getDescription()).isEqualTo("Updated Description");
        assertThat(savedProduct.getCategory()).isEqualTo(category);
        assertThat(savedProduct.getSubcategory()).isEqualTo(subcategory);
    }
}
