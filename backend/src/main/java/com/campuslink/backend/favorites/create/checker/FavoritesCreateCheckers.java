package com.campuslink.backend.favorites.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FavoritesCreateCheckers {

    private final FavoritesRepository favoritesRepository;

    public void checkFavoriteUniqueness(User user, Product product) {
        if (favoritesRepository.existsByUserIdAndProductId(user.getId(), product.getId())) {
            throw new BusinessException("This product has already been added to favorites.");
        }
    }
}
