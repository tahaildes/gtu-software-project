package com.campuslink.backend.product.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ProductMarkSoldRequestDTO(
        @NotBlank(message = "Buyer email is required.")
        @Email(message = "Buyer email must be valid.")
        String buyerEmail
) {
}
