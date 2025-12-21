package com.campuslink.backend.userban.dto.request;

import com.campuslink.backend.userban.entity.BanDuration;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UserBanCreateRequestDTO(
        @NotNull(message = "User ID cannot be null.") Long userId,

        @NotBlank(message = "Ban reason cannot be empty.") @Size(max = 500, message = "Ban reason cannot exceed 500 characters.") String reason,

        @NotNull(message = "Ban duration must be selected.") BanDuration duration) {
}
