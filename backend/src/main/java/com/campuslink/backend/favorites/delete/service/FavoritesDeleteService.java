package com.campuslink.backend.favorites.delete.service;

import com.campuslink.backend.favorites.delete.action.FavoritesDeleteActions;
import com.campuslink.backend.favorites.delete.checker.FavoritesDeleteCheckers;
import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class FavoritesDeleteService {

    private final FavoritesDeleteActions favoritesDeleteActions;
    private final FavoritesDeleteCheckers favoritesDeleteCheckers;

    @Transactional
    public RestResponse<Void> deleteFavorite(final Favorites favorite) {
        // İş kuralları / varlık kontrolü
        favoritesDeleteCheckers.check(favorite);

        // Silme işlemi
        favoritesDeleteActions.delete(favorite);

        // Response
        return RestResponse.success(null, "Ürün favorilerden başarıyla silindi.");
    }
}
