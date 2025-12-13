package com.campuslink.backend.favorites.repository;

import com.campuslink.backend.favorites.entity.FavoritesView;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoritesViewRepository extends JpaRepository<FavoritesView, Long> {

    Page<FavoritesView> findAll(Specification<FavoritesView> spec, Pageable pageable);
}
