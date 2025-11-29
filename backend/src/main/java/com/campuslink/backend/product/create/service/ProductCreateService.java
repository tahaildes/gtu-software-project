package com.campuslink.backend.product.create.service;


import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.product.create.action.ProductCreateActions;
import com.campuslink.backend.product.create.checker.ProductCreateCheckers;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.utils.response.RestResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ProductCreateService {
    private final ProductCreateActions actions;
    private final ProductCreateCheckers checkers;

    @Transactional
    public RestResponse<Void> createProduct(ProductCreateRequestDTO dto, final Category category) {
        checkers.checkProductCreateRequest(dto, category);
        actions.create(dto);

        return RestResponse.success(null, "Ürün başarıyla oluşturuldu.");
    }
}
