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

    /**
     * Yeni favori oluşturma işlemi.
     * Checkers ile doğrulama yapılır (user var mı, product var mı, zaten favori mi).
     * Action aracılığıyla veritabanına kaydedilir.
     * Sadece işlem sonucunu RestResponse olarak döner.
     */
    @Transactional
    public RestResponse<Void> createFavorite(final User user, final Product product) {
        // Kullanıcı gerçekten var mı?
        checkers.checkUserExists(user);

        // Ürün gerçekten var mı?
        checkers.checkProductExists(product);

        // Bu kullanıcı bu ürünü daha önce favoriye eklemiş mi?
        checkers.checkFavoriteUniqueness(user, product);

        // Artık güvenli: Favori kaydını oluştur
        actions.create(user, product);

        return RestResponse.success(null, "Ürün favorilere başarıyla eklendi.");
    }
}
