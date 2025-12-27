package com.campuslink.backend.favorites.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("FavoritesCreateCheckers Tests")
class FavoritesCreateCheckersTest {

    @Mock
    private FavoritesRepository favoritesRepository;

    @InjectMocks
    private FavoritesCreateCheckers checkers;

    private User user;
    private Product product;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("user@gtu.edu.tr")
                .build();

        product = Product.builder()
                .id(1L)
                .title("Test Product")
                .build();
    }

    @Test
    @DisplayName("Should throw when product already in favorites")
    void shouldThrowWhenAlreadyFavorited() {
        // Given
        when(favoritesRepository.existsByUserIdAndProductId(1L, 1L)).thenReturn(true);

        // When & Then
        assertThatThrownBy(() -> checkers.checkFavoriteUniqueness(user, product))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("already been added");
    }

    @Test
    @DisplayName("Should pass when product not in favorites")
    void shouldPassWhenNotFavorited() {
        // Given
        when(favoritesRepository.existsByUserIdAndProductId(1L, 1L)).thenReturn(false);

        // When & Then
        assertThatNoException()
                .isThrownBy(() -> checkers.checkFavoriteUniqueness(user, product));
    }

    @Test
    @DisplayName("Should check correct user and product IDs")
    void shouldCheckCorrectUserAndProductIds() {
        // Given
        User anotherUser = User.builder().id(99L).build();
        Product anotherProduct = Product.builder().id(88L).build();
        when(favoritesRepository.existsByUserIdAndProductId(99L, 88L)).thenReturn(false);

        // When & Then
        assertThatNoException()
                .isThrownBy(() -> checkers.checkFavoriteUniqueness(anotherUser, anotherProduct));
    }
}
