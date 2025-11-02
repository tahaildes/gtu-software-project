package com.campuslink.backend.utils.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Schema(name = "RestResponse", description = "Tüm API cevapları için standart yapı")
public class RestResponse<T> {

    @Schema(description = "İşlemin başarı durumu", example = "true")
    private boolean success;

    @Schema(description = "Sonuç mesajı", example = "İşlem başarıyla tamamlandı.")
    private String message;

    @Schema(description = "Veri içeriği (isteğe bağlı)")
    private T data;

    public static <T> RestResponse<T> success(T data, String message) {
        return new RestResponse<>(true, message, data);
    }

    public static <T> RestResponse<T> error(String message) {
        return new RestResponse<>(false, message, null);
    }
}
