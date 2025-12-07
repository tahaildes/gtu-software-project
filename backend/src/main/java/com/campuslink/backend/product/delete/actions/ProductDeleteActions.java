package com.campuslink.backend.product.delete.actions;

import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class ProductDeleteActions {

    private final ProductRepository productRepository;

    public void delete(final Product product) {
        productRepository.delete(product);
    }
}
