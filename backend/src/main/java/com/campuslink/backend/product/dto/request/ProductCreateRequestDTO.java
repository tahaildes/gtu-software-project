package com.campuslink.backend.product.dto.request;

import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record ProductCreateRequestDTO(

        @NotNull
        Long userId,

        @NotNull(message = "Kategori seçilmesi zorunludur.")
        Long categoryId,

        @NotNull(message = "Alt Kategori seçilmesi zorunludur.")
        Long subcategoryId,

        @NotBlank(message = "Başlık boş bırakılamaz!")
        @Size(max = 100, message = "Başlık en fazla 100 karakter olabilir.")
        String title,

        @NotBlank(message = "Açıklama boş bırakılamaz!")
        String description,

        @DecimalMin(value = "0.01", message = "Fiyat 0'dan büyük olmak zorunda.", inclusive = false)
        BigDecimal price,

        @NotNull(message = "Ürünün ücretli mi ücretsiz mi olacağının seçilmesi zorunludur.")
        Boolean isFree,

        @NotNull(message = "Pazarlık bilgisi zorunludur.")
        Boolean isNegotiable,

        @NotNull(message = "Ürün şartı seçilmelidir.")
        ProductCondition productCondition,

        @NotNull(message = "Ürün durumu seçilmelidir.")
        ProductStatus productStatus,

        @Size(min = 1, max = 5, message = "En az 1, en fazla 5 fotoğraf yüklenebilir.")
        List<String> imageUrls,

        @Size(max = 200, message = "Buluşma noktası en fazla 200 karakter olabilir.")
        String meetingLocation,


        @Size(max = 200, message = "Yazar adı en fazla 200 karakter olabilir.")
        String author,
        @Size(max = 20, message = "Uluslararası Standart Numarası en fazla 20 karakter olabilir.")
        String isbn,
        Integer publicationYear,


        @Size(max = 100, message = "Departman en fazla 100 karakter olabilir.")
        String department,
        @Size(max = 50, message = "Ders Kodu en fazla 50 karakter olabilir.")
        String courseCode,
        @Size(max = 20, message = "Dönem en fazla 20 karakter olabilir.")
        String semester,


        @Size(max = 100, message = "Marka en fazla 100 karakter olabilir.")
        String brand,

        @Size(max = 100, message = "Model en fazla 100 karakter olabilir.")
        String model,

        Integer modelYear,

        Boolean hasWarranty,

        Integer warrantyMonths,

        @Size(max = 50, message = "Renk en fazla 50 karakter olabilir.")
        String color,

        @Size(max = 100, message = "Materyal en fazla 100 karakter olabilir.")
        String material,

        @Size(max = 100, message = "Boyutlar en fazla 100 karakter olabilir.")
        String dimensions,

        @Size(max = 20, message = "Boyut kategorisi en fazla 20 karakter olabilir.")
        String sizeCategory

) {
}
