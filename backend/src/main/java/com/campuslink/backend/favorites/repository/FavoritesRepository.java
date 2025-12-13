package com.campuslink.backend.favorites.repository;

import com.campuslink.backend.favorites.entity.Favorites;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FavoritesRepository extends JpaRepository<Favorites, Long> {

    boolean existsByUserIdAndProductId(Long userId, Long productId);

    Optional<Favorites> findByUserIdAndProductId(Long userId, Long productId);

    Page<Favorites> findByUserId(Long userId, Pageable pageable);
}
