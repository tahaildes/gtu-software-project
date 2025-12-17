package com.campuslink.backend.product.create.action;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductCreateActions {

    private final ProductRepository productRepository;

    public Product create(final ProductCreateRequestDTO dto, final User user, final Category category,
            final Subcategory subCategory) {
        Product product = Product.builder()
                .user(user)
                .category(category)
                .subcategory(subCategory)
                .title(dto.title())
                .description(dto.description())
                .price(dto.price())
                .isFree(dto.isFree())
                .isNegotiable(dto.isNegotiable())
                .conditionStatus(dto.productCondition())
                .status(ProductStatus.ACTIVE)
                .viewCount(0)
                .favoriteCount(0)
                .meetingLocation(dto.meetingLocation())
                .deliveryMethod(dto.deliveryMethod())
                .isSold(false)
                .build();

        return productRepository.save(product);
    }
}
