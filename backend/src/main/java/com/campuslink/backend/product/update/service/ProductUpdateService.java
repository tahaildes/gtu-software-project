package com.campuslink.backend.product.update.service;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.product.update.action.ProductUpdateActions;
import com.campuslink.backend.product.update.checker.ProductUpdateCheckers;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductUpdateService {

    private final ProductUpdateCheckers checkers;
    private final ProductUpdateActions actions;
    private final ProductRepository productRepository;

    @Transactional
    public RestResponse<Void> updateProduct(Product product, ProductUpdateRequestDTO dto,
                                            Category category, Subcategory subcategory) {

        //Aynı şekil product olmadan oluşturabilir miyim?
        Product product1 = productRepository.findById(product.getId()).get();

        checkers.check(product, dto, category, subcategory);
        actions.update(dto, product, category, subcategory);

        return RestResponse.success(null, "Ürün başarıyla güncellendi.");
    }
}
