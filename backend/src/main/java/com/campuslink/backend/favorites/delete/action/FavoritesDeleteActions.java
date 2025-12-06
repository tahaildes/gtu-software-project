package com.campuslink.backend.favorites.delete.action;

import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class FavoritesDeleteActions {

    private final FavoritesRepository favoritesRepository;

    public void delete(final Favorites favorite) {
        favoritesRepository.delete(favorite);
    }
}
