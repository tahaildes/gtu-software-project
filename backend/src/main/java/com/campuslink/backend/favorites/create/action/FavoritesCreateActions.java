package com.campuslink.backend.favorites.create.action;

import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class FavoritesCreateActions {

    private final FavoritesRepository favoritesRepository;

    public Favorites create(User user, Product product) {
        Favorites favorite = Favorites.builder()
                .user(user)
                .product(product)
                .build();

        return favoritesRepository.save(favorite);
    }
}
