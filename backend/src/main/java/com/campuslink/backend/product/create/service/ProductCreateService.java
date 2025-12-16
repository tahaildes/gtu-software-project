package com.campuslink.backend.product.create.service;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.product.create.action.ProductCreateActions;
import com.campuslink.backend.product.create.checker.ProductCreateCheckers;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ProductCreateService {

    private final ProductCreateActions productCreateActions;
    private final ProductCreateCheckers productCreateCheckers;
    private final ProductCreateImageService productCreateImageService;

    @Transactional
    public RestResponse<Void> createProduct(ProductCreateRequestDTO dto, final User user, final Category category, final Subcategory subCategory) {
        productCreateCheckers.check(dto);

        Product product = productCreateActions.create(dto, user, category, subCategory);

        productCreateImageService.createImages(product, dto.imageUrls());

        return RestResponse.success(null, "Product created successfully.");
    }
}
