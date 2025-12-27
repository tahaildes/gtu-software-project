package com.campuslink.backend.product.delete.service;

import com.campuslink.backend.product.delete.actions.ProductDeleteActions;
import com.campuslink.backend.product.delete.checker.ProductDeleteCheckers;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class ProductDeleteService {

    private final ProductDeleteActions productDeleteActions;
    private final ProductDeleteCheckers productDeleteCheckers;

    @Transactional
    public RestResponse<Void> deleteProduct(final Product product, final User currentUser) {

        productDeleteCheckers.check(product, currentUser);

        productDeleteActions.delete(product);

        return RestResponse.success(null, "Product deleted successfully.");
    }
}
