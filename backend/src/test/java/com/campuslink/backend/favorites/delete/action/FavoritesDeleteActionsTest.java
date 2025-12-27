package com.campuslink.backend.favorites.delete.action;

import com.campuslink.backend.favorites.entity.Favorites;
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

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("FavoritesDeleteActions Tests")
class FavoritesDeleteActionsTest {

    @Mock
    private FavoritesRepository favoritesRepository;

    @InjectMocks
    private FavoritesDeleteActions actions;

    private Favorites favorite;

    @BeforeEach
    void setUp() {
        User user = User.builder()
                .id(1L)
                .email("user@gtu.edu.tr")
                .build();

        Product product = Product.builder()
                .id(1L)
                .title("Test Product")
                .build();

        favorite = Favorites.builder()
                .id(1L)
                .user(user)
                .product(product)
                .build();
    }

    @Test
    @DisplayName("Should delete favorite from repository")
    void shouldDeleteFavoriteFromRepository() {
        // When
        actions.delete(favorite);

        // Then
        verify(favoritesRepository, times(1)).delete(favorite);
    }

    @Test
    @DisplayName("Should call repository delete with correct favorite")
    void shouldCallRepositoryDeleteWithCorrectFavorite() {
        // When
        actions.delete(favorite);

        // Then
        verify(favoritesRepository).delete(favorite);
        verifyNoMoreInteractions(favoritesRepository);
    }
}
