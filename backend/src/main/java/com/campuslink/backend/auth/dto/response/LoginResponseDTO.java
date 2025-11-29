package com.campuslink.backend.auth.dto.response;

public record LoginResponseDTO(
        String accessToken,
        String tokenType,
        Long userId,
        String email,
        String fullName,
        String role
) {
}