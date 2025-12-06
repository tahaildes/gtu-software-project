package com.campuslink.backend.product.update.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class ProductUpdateCheckers {

    public void check(Product product) {

        // TODO: Ürün sahibi kontrolü
        if (Boolean.TRUE.equals(product.getIsSold())) {
            throw new BusinessException("Satılmış bir ürün güncellenemez.");
        }
    }
}
