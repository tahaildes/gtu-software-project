package com.campuslink.backend.product.create.service;

import com.campuslink.backend.product.create.action.ProductCreateImageActions;
import com.campuslink.backend.product.entity.Product;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductCreateImageService {

    private final ProductCreateImageActions productCreateImageActions;

    public void createImages(final Product product, final List<String> imageUrls) {
        productCreateImageActions.createImages(product, imageUrls);
    }
}
