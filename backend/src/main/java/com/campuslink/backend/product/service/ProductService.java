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

    public RestResponse<Void> markAsSold(Long productId, User currentUser, String buyerEmail) {
        if (currentUser == null) {
            throw new BusinessException("Authentication required.");
        }

        Product product = findByIdInternal(productId);

        if (product.getUser() == null || !product.getUser().getId().equals(currentUser.getId())) {
            throw new BusinessException("Only the product owner can mark it as sold.",
                    org.springframework.http.HttpStatus.FORBIDDEN);
        }

        if (Boolean.TRUE.equals(product.getIsSold())) {
            throw new BusinessException("Product is already sold.",
                    org.springframework.http.HttpStatus.BAD_REQUEST);
        }

        if (Boolean.TRUE.equals(product.getIsFree()) || Boolean.TRUE.equals(product.getIsNegotiable())) {
            throw new BusinessException("Only for-sale products can be marked as sold.",
                    org.springframework.http.HttpStatus.BAD_REQUEST);
        }

        User buyer;
        try {
            buyer = userService.findByEmailInternal(buyerEmail);
        } catch (BusinessException e) {
            throw new BusinessException("No user found with email: " + buyerEmail,
                    org.springframework.http.HttpStatus.NOT_FOUND);
        }

        if (buyer.getId().equals(currentUser.getId())) {
            throw new BusinessException("Buyer cannot be the seller.",
                    org.springframework.http.HttpStatus.BAD_REQUEST);
        }

        product.setBuyer(buyer);
        product.setIsSold(true);
        product.setSoldAt(java.time.LocalDateTime.now());
        product.setStatus(com.campuslink.backend.product.enums.ProductStatus.SOLD);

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
