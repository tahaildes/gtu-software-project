package com.campuslink.backend.product.create.action;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.repository.CategoryRepository;
import com.campuslink.backend.common.subcategory.entity.SubCategory;
import com.campuslink.backend.common.subcategory.repository.SubCategoryRepository;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductCreateActions {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SubCategoryRepository subCategoryRepository;


    public Product create(ProductCreateRequestDTO dto) {

        User user = userRepository.findById(dto.userId())
                .orElseThrow(() -> new BusinessException("User not found"));


        Category category = categoryRepository.findById(dto.categoryId())
                .orElseThrow(() -> new BusinessException("Category not found"));


        SubCategory subCategory = subCategoryRepository.findById(dto.subcategoryId())
                .orElseThrow(() -> new BusinessException("SubCategory not found"));


        Product product = Product.builder()
                .user(user)
                .category(category)
                .subCategory(subCategory)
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
                .isSold(false)

                /*
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                */

                .author(dto.author())
                .isbn(dto.isbn())
                .publicationYear(dto.publicationYear())

                .department(dto.department())
                .courseCode(dto.courseCode())
                .semester(dto.semester())

                .brand(dto.brand())
                .model(dto.model())
                .modelYear(dto.modelYear())
                .hasWarranty(dto.hasWarranty())
                .warrantyMonths(dto.warrantyMonths())
                .color(dto.color())
                .material(dto.material())
                .dimensions(dto.dimensions())
                .sizeCategory(dto.sizeCategory())
                .build();


        return productRepository.save(product);
    }
}
