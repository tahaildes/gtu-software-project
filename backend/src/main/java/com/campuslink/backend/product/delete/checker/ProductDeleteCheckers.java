package com.campuslink.backend.product.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProductDeleteCheckers {

    private final ProductRepository productRepository;

    public void check(Product product) {
        checkOnlyOwnerCanDelete(product, product.getUser().getId());
    }

    private void checkOnlyOwnerCanDelete(Product product, Long currentUserId) {

        //TODO: Ürün sahibi kontrolü
        if (!product.getUser().getId().equals(currentUserId)) {
            throw new BusinessException("Only owner user can delete products.");
        }
    }
}
