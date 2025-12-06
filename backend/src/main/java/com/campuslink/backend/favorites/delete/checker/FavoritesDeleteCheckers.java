package com.campuslink.backend.favorites.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FavoritesDeleteCheckers {

    private final FavoritesRepository favoritesRepository;

    /**
     * Favori kaydının gerçekten var olup olmadığını kontrol eder.
     */
    public void check(Favorites favorite) {
        checkFavoriteExists(favorite);
    }

    private void checkFavoriteExists(Favorites favorite) {
        if (favorite == null) {
            throw new BusinessException("Silinmek istenen favori kaydı bulunamadı.");
        }
    }
}
