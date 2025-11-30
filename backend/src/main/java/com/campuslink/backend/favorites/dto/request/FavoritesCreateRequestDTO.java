package com.campuslink.backend.favorites.dto.request;

import jakarta.validation.constraints.NotNull;

public record FavoritesCreateRequestDTO(

        @NotNull(message = "Kullanıcı ID boş olamaz.")
        Long userId,

        @NotNull(message = "Ürün ID boş olamaz.")
        Long productId

) {
}
