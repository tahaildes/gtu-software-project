package com.campuslink.backend.favorites.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FavoritesCreateCheckers {

    private final FavoritesRepository favoritesRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    /**
     * Kullanıcı veritabanında mevcut mu?
     */
    public void checkUserExists(User user) {
        if (!userRepository.existsById(user.getId())) {
            throw new BusinessException("Kullanıcı bulunamadı.");
        }
    }

    /**
     * Ürün veritabanında mevcut mu?
     */
    public void checkProductExists(Product product) {
        if (!productRepository.existsById(product.getId())) {
            throw new BusinessException("Ürün bulunamadı.");
        }
    }

    /**
     * Aynı kullanıcı aynı ürünü tekrar favoriye ekleyemez.
     */
    public void checkFavoriteUniqueness(User user, Product product) {
        if (favoritesRepository.existsByUserIdAndProductId(user.getId(), product.getId())) {
            throw new BusinessException("Bu ürün zaten favorilere eklenmiş.");
        }
    }
}
