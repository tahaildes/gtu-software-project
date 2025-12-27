package com.campuslink.backend.product.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.product.dto.response.ProductDetailResponseDTO;
import com.campuslink.backend.product.entity.ProductImages;
import com.campuslink.backend.product.entity.ProductView;
import com.campuslink.backend.product.repository.ProductImagesRepository;
import com.campuslink.backend.product.repository.ProductViewRepository;
import lombok.RequiredArgsConstructor;
import com.campuslink.backend.product.specification.ProductSpecification;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.campuslink.backend.exception.BusinessException;

@Service
@RequiredArgsConstructor
public class ProductQueryService extends BaseQueryService<ProductView> {

    private final ProductViewRepository productViewRepository;
    private final ProductImagesRepository productImagesRepository;

    @Override
    protected Page<ProductView> execute(Specification<ProductView> spec, Pageable pageable) {
        return productViewRepository.findAll(spec, pageable);
    }

    @Override
    public Page<ProductView> search(Map<String, Object> filters) {
        String rawSearch = filters.containsKey("search") ? String.valueOf(filters.get("search")) : null;

        Specification<ProductView> baseSpec = buildSpecification(filters);
        Specification<ProductView> searchSpec = ProductSpecification.searchInTitleOrDescription(rawSearch);

        Specification<ProductView> combined = baseSpec;
        if (searchSpec != null) {
            combined = (combined == null) ? searchSpec : combined.and(searchSpec);
        }

        Pageable pageable = buildPageable(filters);
        return execute(combined, pageable);
    }

    public Page<ProductView> getMyListings(Long userId, int pageNo, int pageSize) {
        Pageable pageable = PageRequest.of(pageNo, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        return productViewRepository.findByUserId(userId, pageable);
    }

    public ProductView getProductById(Long id) {
        return productViewRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Product not found", HttpStatus.NOT_FOUND));
    }

    /**
     * Get product details with all images (not just main image)
     */
    public ProductDetailResponseDTO getProductDetailWithImages(Long id) {
        ProductView productView = getProductById(id);

        // Fetch all images for this product
        List<ProductImages> productImages = productImagesRepository.findAllByProductId(id);
        List<ProductDetailResponseDTO.ProductImageDTO> imageDTOs = productImages.stream()
                .map(img -> ProductDetailResponseDTO.ProductImageDTO.builder()
                        .id(img.getId())
                        .url(img.getImageUrl())
                        .isMain(img.getIsMain())
                        .orderIndex(img.getOrderIndex())
                        .build())
                .collect(Collectors.toList());

        // Map ProductView to ProductDetailResponseDTO
        return ProductDetailResponseDTO.builder()
                .id(productView.getId())
                .userId(productView.getUserId())
                .categoryId(productView.getCategoryId())
                .subcategoryId(productView.getSubcategoryId())
                .buyerId(productView.getBuyerId())
                .title(productView.getTitle())
                .description(productView.getDescription())
                .price(productView.getPrice())
                .isFree(productView.getIsFree())
                .isNegotiable(productView.getIsNegotiable())
                .conditionStatus(productView.getConditionStatus())
                .status(productView.getStatus())
                .viewCount(productView.getViewCount())
                .favoriteCount(productView.getFavoriteCount())
                .meetingLocation(productView.getMeetingLocation())
                .deliveryMethod(productView.getDeliveryMethod())
                .isSold(productView.getIsSold())
                .soldAt(productView.getSoldAt())
                .createdAt(productView.getCreatedAt())
                .updatedAt(productView.getUpdatedAt())
                .sellerFirstName(productView.getSellerFirstName())
                .sellerLastName(productView.getSellerLastName())
                .sellerProfilePhotoUrl(productView.getSellerProfilePhotoUrl())
                .buyerFirstName(productView.getBuyerFirstName())
                .buyerLastName(productView.getBuyerLastName())
                .categoryName(productView.getCategoryName())
                .subcategoryName(productView.getSubcategoryName())
                .auctionEndTime(productView.getAuctionEndTime())
                .donationEndTime(productView.getDonationEndTime())
                .images(imageDTOs)
                .build();
    }
}
