package com.campuslink.backend.favorites.controller;

import com.campuslink.backend.favorites.dto.request.FavoritesCreateRequestDTO;
import com.campuslink.backend.favorites.service.FavoritesService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/favorites")
@Tag(name = "Favorites API", description = "Favori ürün yönetimi işlemleri")
@RequiredArgsConstructor
public class FavoritesController {

    private final FavoritesService favoritesService;

    // CREATE -------------------------------------------------------
    @Operation(summary = "Yeni favori ekle", description = "Bir ürünü favorilere ekler.")
    @PostMapping("/create")
    public RestResponse<Void> createFavorite(@Valid @RequestBody FavoritesCreateRequestDTO dto) {
        return favoritesService.create(dto);
    }

    // DELETE -------------------------------------------------------
    @Operation(
            summary = "Favori sil",
            description = "Favori kaydını ID ile siler."
    )
    @DeleteMapping("/delete")
    public RestResponse<Void> deleteFavorite(@RequestParam Long id) {
        return favoritesService.delete(id);
    }
}
