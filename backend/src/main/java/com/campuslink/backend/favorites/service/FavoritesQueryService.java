package com.campuslink.backend.favorites.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.favorites.entity.FavoritesView;
import com.campuslink.backend.favorites.repository.FavoritesViewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class FavoritesQueryService extends BaseQueryService<FavoritesView> {

    private final FavoritesViewRepository favoritesViewRepository;

    @Override
    protected Page<FavoritesView> execute(Specification<FavoritesView> spec, Pageable pageable) {
        return favoritesViewRepository.findAll(spec, pageable);
    }

    @Override
    protected Sort buildSort(Map<String, Object> filters) {
        if (!filters.containsKey("sort")) {
            // Use favoriteId as default sort field, descending to show newest first
            return Sort.by(Sort.Direction.DESC, "favoriteId");
        }
        return super.buildSort(filters);
    }
}
