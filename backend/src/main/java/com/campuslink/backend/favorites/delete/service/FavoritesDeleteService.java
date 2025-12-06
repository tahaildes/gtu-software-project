package com.campuslink.backend.favorites.delete.service;

import com.campuslink.backend.favorites.delete.action.FavoritesDeleteActions;
import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class FavoritesDeleteService {

    private final FavoritesDeleteActions favoritesDeleteActions;

    @Transactional
    public RestResponse<Void> deleteFavorite(final Favorites favorite) {

        favoritesDeleteActions.delete(favorite);

        return RestResponse.success(null, "The product has been successfully removed from favorites.");
    }
}
