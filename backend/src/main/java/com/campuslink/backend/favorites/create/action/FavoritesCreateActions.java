package com.campuslink.backend.favorites.create.action;
//TODO: Yorum satırları kaldıralacak, argüman olarak verilen product Product türünden olacak
import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.product.entity.Product;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class FavoritesCreateActions {

    private final FavoritesRepository favoritesRepository;

    /**
     * Verilen User ve Product ile Favorites entity oluşturur, repoya kaydeder ve döner.
     */
    public Favorites create(User user, Product product) {
        Favorites favorite = Favorites.builder()
                .user(user)
                .product(product)
                .build();

        return favoritesRepository.save(favorite);
    }
}
