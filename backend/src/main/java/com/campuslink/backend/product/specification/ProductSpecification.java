package com.campuslink.backend.product.specification;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.ProductView;
import org.springframework.data.jpa.domain.Specification;

public class ProductSpecification {

    // 🔒 Utility class → instance alınmasın
    private ProductSpecification() {
        throw new BusinessException("Utility class");
    }

    public static Specification<ProductView> searchInTitleOrDescription(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return null;
        }

        String like = "%" + keyword.toLowerCase() + "%";

        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("title")), like),
                cb.like(cb.lower(root.get("description")), like)
        );
    }
}
