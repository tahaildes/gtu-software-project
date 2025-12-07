package com.campuslink.backend.favorites.create.service;

import com.campuslink.backend.favorites.create.action.FavoritesCreateActions;
import com.campuslink.backend.favorites.create.checker.FavoritesCreateCheckers;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class FavoritesCreateService {

    private final FavoritesCreateCheckers checkers;
    private final FavoritesCreateActions actions;

    @Transactional
    public RestResponse<Void> createFavorite(final User user, final Product product) {

        checkers.checkFavoriteUniqueness(user, product);

        actions.create(user, product);

        return RestResponse.success(null, "The product has been successfully added to favorites.");
    }
}
