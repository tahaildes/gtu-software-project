package com.campuslink.backend.favorites.repository;

import com.campuslink.backend.favorites.entity.Favorites;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FavoritesRepository extends JpaRepository<Favorites, Long> {

    // Aynı kullanıcı aynı ürünü favoriye eklemiş mi?
    boolean existsByUserIdAndProductId(Long userId, Long productId);
    /*TODO: Optional favorites kısmını sor */
    // (Delete için kullanılabilir)
    Optional<Favorites> findByUserIdAndProductId(Long userId, Long productId);
}
