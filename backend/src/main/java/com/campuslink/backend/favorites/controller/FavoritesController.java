package com.campuslink.backend.favorites.controller;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.dto.request.FavoritesCreateRequestDTO;
import com.campuslink.backend.favorites.dto.response.FavoriteItemDTO;
import com.campuslink.backend.favorites.service.FavoritesService;
import com.campuslink.backend.security.JwtTokenProvider;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/favorites")
@Tag(name = "Favorites API", description = "Favori ürün yönetimi işlemleri")
@RequiredArgsConstructor
public class FavoritesController {

    private final FavoritesService favoritesService;
    private final JwtTokenProvider jwtTokenProvider;

    // CREATE -------------------------------------------------------
    @Operation(summary = "Yeni favori ekle", description = "Bir ürünü favorilere ekler.")
    @PostMapping("/create")
    public RestResponse<Void> createFavorite(@Valid @RequestBody FavoritesCreateRequestDTO dto) {
        return favoritesService.create(dto);
    }

    // DELETE -------------------------------------------------------
    @Operation(summary = "Favori sil", description = "Favori kaydını ID ile siler.")
    @DeleteMapping("/delete")
    public RestResponse<Void> deleteFavorite(@RequestParam Long id) {
        return favoritesService.delete(id);
    }

    // GET MY FAVORITES ---------------------------------------------
    @Operation(summary = "Favorilerimi getir", description = "Giriş yapmış kullanıcının favori ürünlerini getirir.")
    @GetMapping("/my-favorites")
    public ResponseEntity<Page<FavoriteItemDTO>> getMyFavorites(
            HttpServletRequest request,
            @RequestParam(defaultValue = "0") int pageNo,
            @RequestParam(defaultValue = "20") int pageSize
    ) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new BusinessException("Authorization header missing");
        }
        String token = authHeader.substring(7);
        Long userId = jwtTokenProvider.getUserId(token);

        return ResponseEntity.ok(favoritesService.getMyFavorites(userId, pageNo, pageSize));
    }
}
