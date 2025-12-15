package com.campuslink.backend.product.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.product.entity.ProductView;
import com.campuslink.backend.product.repository.ProductViewRepository;
import lombok.RequiredArgsConstructor;
import com.campuslink.backend.product.specification.ProductSpecification;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.ProductView;
import com.campuslink.backend.product.repository.ProductViewRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductQueryService extends BaseQueryService<ProductView> {

    private final ProductViewRepository productViewRepository;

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
                .orElseThrow(() -> new BusinessException("Ürün bulunamadı", HttpStatus.NOT_FOUND));
    }
}
