package com.campuslink.backend.media.service;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClient;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.campuslink.backend.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class MediaUploadService {

    private static final int MAX_FILES = 5;
    private static final long MAX_BYTES = 8L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of(
            MediaType.IMAGE_JPEG_VALUE,
            MediaType.IMAGE_PNG_VALUE,
            "image/webp");

    private final BlobServiceClient blobServiceClient;

    @Value("${azure.storage.container-name}")
    private String containerName;

    public List<String> uploadImages(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Please upload at least one photo.");
        }
        if (files.size() > MAX_FILES) {
            throw new IllegalArgumentException("You can upload up to " + MAX_FILES + " images.");
        }

        BlobContainerClient container = blobServiceClient.getBlobContainerClient(containerName);
        if (!container.exists()) {
            container.create();
        }

        List<String> urls = new ArrayList<>(files.size());

        for (MultipartFile file : files) {
            validate(file);

            String ext = guessExtension(file.getOriginalFilename(), file.getContentType());
            String blobName = "products/" + UUID.randomUUID() + ext;

            BlobClient blob = container.getBlobClient(blobName);

            try (InputStream is = file.getInputStream()) {
                blob.upload(is, file.getSize(), true);
                blob.setHttpHeaders(new BlobHttpHeaders().setContentType(file.getContentType()));
                urls.add(blob.getBlobUrl());
            } catch (Exception e) {
                throw new BusinessException("Image upload failed: " + safeName(file.getOriginalFilename()),
                        HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }

        return urls;
    }

    public boolean deleteImage(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            return false;
        }

        try {
            String blobName = extractBlobName(imageUrl);
            if (blobName == null) {
                log.warn("Could not extract blob name from URL: {}", imageUrl);
                return false;
            }

            BlobContainerClient container = blobServiceClient.getBlobContainerClient(containerName);
            BlobClient blob = container.getBlobClient(blobName);

            if (blob.exists()) {
                blob.delete();
                log.info("Deleted blob: {}", blobName);
                return true;
            } else {
                log.warn("Blob does not exist: {}", blobName);
                return false;
            }
        } catch (Exception e) {
            log.error("Failed to delete image from Azure: {}", imageUrl, e);
            return false;
        }
    }

    public int deleteImages(List<String> imageUrls) {
        if (imageUrls == null || imageUrls.isEmpty()) {
            return 0;
        }

        int deletedCount = 0;
        for (String url : imageUrls) {
            if (deleteImage(url)) {
                deletedCount++;
            }
        }
        return deletedCount;
    }

    private String extractBlobName(String imageUrl) {
        try {
            String containerPath = "/" + containerName + "/";
            int containerIndex = imageUrl.indexOf(containerPath);
            if (containerIndex >= 0) {
                String encodedBlobName = imageUrl.substring(containerIndex + containerPath.length());
                // Decode URL-encoded characters (e.g., %2F -> /)
                String decodedBlobName = java.net.URLDecoder.decode(encodedBlobName, "UTF-8");
                log.debug("Extracted blob name: {} (from encoded: {})", decodedBlobName, encodedBlobName);
                return decodedBlobName;
            }
            return null;
        } catch (Exception e) {
            log.error("Error extracting blob name from URL: {}", imageUrl, e);
            return null;
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Empty file is not allowed.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("File too large (max 8MB): " + safeName(file.getOriginalFilename()));
        }
        String ct = file.getContentType();
        if (ct == null || !ALLOWED_TYPES.contains(ct)) {
            throw new IllegalArgumentException("Unsupported file type: " + ct);
        }
    }

    private String guessExtension(String originalName, String contentType) {
        if (originalName != null) {
            int dot = originalName.lastIndexOf('.');
            if (dot >= 0 && dot < originalName.length() - 1) {
                String ext = originalName.substring(dot).toLowerCase(Locale.ROOT);
                if (ext.matches("^\\.(jpg|jpeg|png|webp)$"))
                    return ext;
            }
        }
        if (MediaType.IMAGE_PNG_VALUE.equals(contentType))
            return ".png";
        if ("image/webp".equals(contentType))
            return ".webp";
        return ".jpg";
    }

    private String safeName(String name) {
        return name == null ? "unknown" : name.replaceAll("[\\r\\n\\t]", "_");
    }
}
