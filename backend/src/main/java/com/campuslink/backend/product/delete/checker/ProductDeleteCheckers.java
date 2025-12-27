package com.campuslink.backend.product.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProductDeleteCheckers {

    public void check(Product product, User currentUser) {
        checkOnlyOwnerOrAdminCanDelete(product, currentUser);
    }

    private void checkOnlyOwnerOrAdminCanDelete(Product product, User currentUser) {
        // Allow if user is admin
        if (currentUser.getRole() == UserRole.ADMIN) {
            return;
        }

        // Allow if user is the owner
        if (!product.getUser().getId().equals(currentUser.getId())) {
            throw new BusinessException("Only owner or admin can delete products.");
        }
    }
}
