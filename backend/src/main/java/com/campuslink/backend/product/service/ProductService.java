package com.campuslink.backend.product.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.common.category.service.CategoryService;
import com.campuslink.backend.common.category.service.SubcategoryService;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.create.service.ProductCreateService;
import com.campuslink.backend.product.delete.service.ProductDeleteService;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import com.campuslink.backend.product.update.service.ProductUpdateService;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductCreateService productCreateService;
    private final UserService userService;
    private final CategoryService categoryService;
    private final SubcategoryService subCategoryService;
    private final ProductUpdateService productUpdateService;
    private final ProductDeleteService productDeleteService;
    private final ProductRepository productRepository;

    public RestResponse<Void> create(ProductCreateRequestDTO dto) {
        User user = userService.findByIdInternal(dto.userId());
        Category category = categoryService.findById(dto.categoryId());
        Subcategory subCategory = subCategoryService.findById(dto.subcategoryId());

        return productCreateService.createProduct(dto, user, category, subCategory);
    }

    public RestResponse<Void> update(ProductUpdateRequestDTO dto) {
        Product product = findByIdInternal(dto.id());
        Category category = categoryService.findById(dto.categoryId());
        Subcategory subCategory = subCategoryService.findById(dto.subcategoryId());

        return productUpdateService.updateProduct(product, dto, category, subCategory);
    }

    public RestResponse<Void> delete(Long id, Long currentUserId) {
        Product product = findByIdInternal(id);
        User currentUser = userService.findByIdInternal(currentUserId);
        return productDeleteService.deleteProduct(product, currentUser);
    }

    public RestResponse<Void> markAsSold(Long productId) {
        Product product = findByIdInternal(productId);

        product.setIsSold(true);
        product.setSoldAt(java.time.LocalDateTime.now());
        product.setStatus(com.campuslink.backend.product.enums.ProductStatus.PASSIVE);

        productRepository.save(product);

        return RestResponse.success(null, "Product marked as sold");
    }

    public Product findByIdInternal(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Product not found."));
    }

    public RestResponse<Integer> incrementViewCount(Long productId) {
        Product product = findByIdInternal(productId);
        Integer current = product.getViewCount();
        int safeCurrent = current == null ? 0 : current;
        product.setViewCount(safeCurrent + 1);
        productRepository.save(product);
        return RestResponse.success(product.getViewCount(), "View count incremented");
    }
}
