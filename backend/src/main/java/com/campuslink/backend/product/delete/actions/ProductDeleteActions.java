package com.campuslink.backend.product.delete.actions;

import com.campuslink.backend.media.service.MediaUploadService;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.entity.ProductImages;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@AllArgsConstructor
@Component
public class ProductDeleteActions {

    private final ProductRepository productRepository;
    private final MediaUploadService mediaUploadService;

    public void delete(final Product product) {
        // 1. Collect all image URLs from product
        List<String> imageUrls = new ArrayList<>();

        // Force fetch images collection (lazy loading workaround)
        if (product.getImages() != null) {
            // Trigger Hibernate fetch by accessing collection
            int size = product.getImages().size();
            log.debug("Product {} has {} images to delete", product.getId(), size);

            for (ProductImages img : product.getImages()) {
                if (img.getImageUrl() != null && !img.getImageUrl().isBlank()) {
                    imageUrls.add(img.getImageUrl());
                }
            }
        }

        // 2. Delete images from Azure Blob Storage
        if (!imageUrls.isEmpty()) {
            log.info("Deleting {} images from Azure for product {}", imageUrls.size(), product.getId());
            int deletedCount = mediaUploadService.deleteImages(imageUrls);
            log.info("Successfully deleted {}/{} images from Azure", deletedCount, imageUrls.size());
        } else {
            log.info("No images to delete for product {}", product.getId());
        }

        // 3. Delete product (cascade delete handles database records)
        productRepository.delete(product);
        log.info("Product {} deleted successfully", product.getId());
    }
}
