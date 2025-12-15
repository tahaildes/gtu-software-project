package com.campuslink.backend.favorites.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FavoriteItemDTO(
    Long favoriteId,
    Long productId,
    String productTitle,
    String productImageUrl,
    BigDecimal price,
    Boolean isFree,
    String sellerName,
    String sellerAvatarUrl,
    LocalDateTime createdAt
) {}
