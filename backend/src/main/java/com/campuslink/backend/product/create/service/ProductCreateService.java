package com.campuslink.backend.product.create.service;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.subcategory.entity.SubCategory;
import com.campuslink.backend.product.create.action.ProductCreateActions;
import com.campuslink.backend.product.create.checker.ProductCreateCheckers;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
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

    @Transactional
    public RestResponse<Void> createProduct(ProductCreateRequestDTO dto, final User user, final Category category, final SubCategory subCategory) {
        productCreateCheckers.check(dto, category);

        productCreateActions.create(dto, user, category, subCategory);

        return RestResponse.success(null, "Product created successfully.");
    }
}
