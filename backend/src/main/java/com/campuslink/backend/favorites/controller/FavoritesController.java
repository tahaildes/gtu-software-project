package com.campuslink.backend.favorites.controller;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.dto.request.FavoritesCreateRequestDTO;
import com.campuslink.backend.favorites.dto.response.FavoriteItemDTO;
import com.campuslink.backend.favorites.entity.FavoritesView;
import com.campuslink.backend.favorites.service.FavoritesQueryService;
import com.campuslink.backend.favorites.service.FavoritesService;
import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.security.JwtTokenProvider;
import com.campuslink.backend.utils.response.RestResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/favorites")
@Tag(name = "Favorites API", description = "Favori ürün yönetimi işlemleri")
@RequiredArgsConstructor
public class FavoritesController {

    private final FavoritesService favoritesService;
    private final JwtTokenProvider jwtTokenProvider;
    private final FavoritesQueryService favoritesQueryService;

    // SEARCH -------------------------------------------------------
    @Operation(
            summary = "Search favorites",
            description = "Dynamically searches favorites using query filters, sorting and pagination (e.g., favoriteUserId.eq, productTitle.ilike, sort=favoriteCreatedAt,desc, pageNo, pageSize)."
    )
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            description = "Dynamic favorites search filters",
            content = @Content(
                    mediaType = "application/json",
                    schema = @Schema(implementation = Map.class),
                    examples = @ExampleObject(
                            value = """
                                    {
                                      "pageNo": 0,
                                      "pageSize": 10,
                                      "favoriteUserId.eq": 1,
                                      "productTitle.ilike": "mouse",
                                      "productCondition.eq": "USED",
                                      "sort": "favoriteCreatedAt,desc"
                                    }
                                    """
                    )
            )
    )
    public ResponseEntity<Page<FavoritesView>> search(@RequestBody Map<String, Object> filters) {

        Object conditionVal = filters.get("productCondition.eq");
        if (conditionVal != null) {
            try {
                ProductCondition condition = ProductCondition.valueOf(conditionVal.toString());
                filters.put("productCondition.eq", condition);
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid product condition: " + conditionVal);
            }
        }

        Object statusVal = filters.get("productStatus.eq");
        if (statusVal != null) {
            try {
                ProductStatus status = ProductStatus.valueOf(statusVal.toString());
                filters.put("productStatus.eq", status);
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid product status: " + statusVal);
            }
        }

        return ResponseEntity.ok(favoritesQueryService.search(filters));
    }

    // CREATE -------------------------------------------------------
    @Operation(summary = "Yeni favori ekle", description = "Bir ürünü favorilere ekler.")
    @PostMapping("/create")
    public RestResponse<Void> createFavorite(@RequestBody Map<String, Object> payload, HttpServletRequest request) {
        Object productIdObj = payload.get("productId");
        if (productIdObj == null) {
            throw new BusinessException("Product id is required.");
        }

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new BusinessException("Authorization header missing");
        }
        String token = authHeader.substring(7);
        Long userId = jwtTokenProvider.getUserId(token);

        Long productId;
        try {
            productId = Long.valueOf(productIdObj.toString());
        } catch (NumberFormatException e) {
            throw new BusinessException("Invalid product id: " + productIdObj);
        }

        FavoritesCreateRequestDTO dto = new FavoritesCreateRequestDTO(userId, productId);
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
