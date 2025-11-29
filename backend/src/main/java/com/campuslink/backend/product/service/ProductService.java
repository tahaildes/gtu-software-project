package com.campuslink.backend.product.service;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.product.create.service.ProductCreateService;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductCreateService productCreateService;

    public RestResponse<Void> create(ProductCreateRequestDTO dto, final Category category) {
        return productCreateService.createProduct(dto, category);
    }
}
