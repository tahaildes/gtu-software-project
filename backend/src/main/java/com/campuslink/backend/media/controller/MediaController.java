package com.campuslink.backend.media.controller;

import com.campuslink.backend.media.dto.response.MediaUploadResponseDTO;
import com.campuslink.backend.media.service.MediaUploadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/media")
@Tag(name = "Media", description = "Media upload operations (Azure Blob Storage)")
public class MediaController {

    private final MediaUploadService mediaUploadService;

    @Operation(
            summary = "Upload images",
            description = "Uploads 1-5 images (jpeg/png/webp, max 8MB each) to Azure Blob Storage and returns URLs."
    )
    @ApiResponse(
            responseCode = "200",
            description = "Uploaded successfully",
            content = @Content(
                    mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = MediaUploadResponseDTO.class)
            )
    )
    @ApiResponse(responseCode = "400", description = "Validation error (file type/size/count etc.)")
    @ApiResponse(responseCode = "500", description = "Upload failed")
    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    public MediaUploadResponseDTO upload(
            @Parameter(
                    description = "Image files",
                    required = true,
                    content = @Content(
                            array = @ArraySchema(schema = @Schema(type = "string", format = "binary"))
                    )
            )
            @RequestPart("files") MultipartFile[] files
    ) {
        List<MultipartFile> list = (files == null) ? List.of() : Arrays.asList(files);
        return new MediaUploadResponseDTO(mediaUploadService.uploadImages(list));
    }
}
