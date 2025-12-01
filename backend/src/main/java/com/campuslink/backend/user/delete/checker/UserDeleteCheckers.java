package com.campuslink.backend.user.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserDeleteCheckers {

    private final ProductRepository productRepository;

    public void check(User user) {
        checkIsUserHasActiveProducts(user);
    }

    private void checkIsUserHasActiveProducts(User user) {
        boolean hasActiveProducts =
                productRepository.existsByUserAndStatus(user, ProductStatus.ACTIVE);

        if (hasActiveProducts) {
            throw new BusinessException("User cannot be deleted because they have active products.");
        }
    }

    // TODO: Aktif auction kontrolü eklenecek
}