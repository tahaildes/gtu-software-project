package com.campuslink.backend.media.dto.response;

import java.util.List;

public record MediaUploadResponseDTO(
        List<String> urls
) {
}
