package com.campuslink.backend.favorites.dto.request;

import jakarta.validation.constraints.NotNull;

public record FavoritesCreateRequestDTO(

        @NotNull(message = "User cannot be empty.")
        Long userId,

        @NotNull(message = "Product cannot be empty.")
        Long productId
) {
}
