package com.campuslink.backend.product.create.action;

import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.entity.ProductImages;
import com.campuslink.backend.product.repository.ProductImagesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductCreateImageActions {

    private final ProductImagesRepository productImagesRepository;

    public List<ProductImages> createImages(final Product product, final List<String> imageUrls) {
        if (imageUrls == null || imageUrls.isEmpty()) {
            return List.of();
        }

        List<ProductImages> images = new ArrayList<>(imageUrls.size());

        for (int i = 0; i < imageUrls.size(); i++) {
            String url = imageUrls.get(i);

            ProductImages img = ProductImages.builder()
                    .product(product)
                    .imageUrl(url)
                    .isMain(i == 0)
                    .orderIndex(i)
                    .build();

            images.add(img);
        }

        return productImagesRepository.saveAll(images);
    }
}
