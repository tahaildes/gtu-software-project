package com.campuslink.backend.product.dto.request;

import com.campuslink.backend.product.enums.ProductCondition;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record ProductUpdateRequestDTO(
        //TODO: TAHAYA SOR
        // Bence gerek yok ama bazı yerlerde kullanmam gerekti galiba
        @NotNull
        Long productId,


        @NotNull
        Long userId,

        @NotNull(message = "Kategori seçilmesi zorunludur.")
        Long categoryId,

        @NotNull(message = "Alt Kategori seçilmesi zorunludur.")
        Long subcategoryId,

        @NotBlank(message = "Başlık boş bırakılamaz!")
        @Size(max = 100, message = "Başlık en fazla 100 karakter olabilir.")
        String title,

        String description,

        @NotNull
        @Positive
        BigDecimal price,

        @NotNull(message = "Ürünün ücretli mi ücretsiz mi olacağının seçilmesi zorunludur.")
        Boolean isFree,

        @NotNull(message = "Pazarlık bilgisi zorunludur.")
        Boolean isNegotiable,

        @NotNull(message = "Ürünün durumu seçilmelidir.")
        ProductCondition productCondition,

        @Size(min = 1, max = 5, message = "En az 1, en fazla 5 fotoğraf yüklenebilir.")
        List<String> imageUrls,

        @Size(max = 200, message = "Buluşma noktası en fazla 200 karakter olabilir.")
        String meetingLocation,

        @Size(max = 50, message = "Teslim şekli en fazla 50 karakter olabilir.")
        String deliveryMethod
) {
}
