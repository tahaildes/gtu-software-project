package com.campuslink.backend.product.service;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.service.CategoryService;
import com.campuslink.backend.common.subcategory.entity.SubCategory;
import com.campuslink.backend.common.subcategory.service.SubCategoryService;
import com.campuslink.backend.product.create.service.ProductCreateService;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductCreateService productCreateService;
    private final UserService userService;
    private final CategoryService categoryService;
    private final SubCategoryService subCategoryService;

    public RestResponse<Void> create(ProductCreateRequestDTO dto) {
        User user = userService.findByIdInternal(dto.userId());
        Category category = categoryService.findById(dto.categoryId());
        SubCategory subCategory = subCategoryService.findById(dto.subcategoryId());

        return productCreateService.createProduct(dto, user, category, subCategory);
    }
}
