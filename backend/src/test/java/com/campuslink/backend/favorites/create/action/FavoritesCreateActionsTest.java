package com.campuslink.backend.favorites.create.action;

import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("FavoritesCreateActions Tests")
class FavoritesCreateActionsTest {

    @Mock
    private FavoritesRepository favoritesRepository;

    @InjectMocks
    private FavoritesCreateActions actions;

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
    @DisplayName("Should create favorite with correct user and product")
    void shouldCreateFavoriteWithCorrectUserAndProduct() {
        // Given
        when(favoritesRepository.save(any(Favorites.class))).thenAnswer(inv -> {
            Favorites fav = inv.getArgument(0);
            fav.setId(1L);
            return fav;
        });

        // When
        Favorites result = actions.create(user, product);

        // Then
        assertThat(result.getUser()).isEqualTo(user);
        assertThat(result.getProduct()).isEqualTo(product);
    }

    @Test
    @DisplayName("Should save favorite to repository")
    void shouldSaveFavoriteToRepository() {
        // Given
        when(favoritesRepository.save(any(Favorites.class))).thenAnswer(inv -> {
            Favorites fav = inv.getArgument(0);
            fav.setId(1L);
            return fav;
        });

        // When
        actions.create(user, product);

        // Then
        ArgumentCaptor<Favorites> favCaptor = ArgumentCaptor.forClass(Favorites.class);
        verify(favoritesRepository, times(1)).save(favCaptor.capture());

        Favorites savedFav = favCaptor.getValue();
        assertThat(savedFav.getUser()).isEqualTo(user);
        assertThat(savedFav.getProduct()).isEqualTo(product);
    }

    @Test
    @DisplayName("Should return saved favorite entity")
    void shouldReturnSavedFavoriteEntity() {
        // Given
        when(favoritesRepository.save(any(Favorites.class))).thenAnswer(inv -> {
            Favorites fav = inv.getArgument(0);
            fav.setId(99L);
            return fav;
        });

        // When
        Favorites result = actions.create(user, product);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(99L);
    }
}
