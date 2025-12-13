package com.campuslink.backend.product.controller;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.ProductView;
import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.service.ProductQueryService;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products API", description = "Ürün Yönetimi İşlemleri")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ProductQueryService productQueryService;

    // MY LISTINGS -----------------------------------------------------------------------------------
    @Operation(summary = "Kullanıcının kendi ürünlerini getir", description = "Oturum açmış kullanıcının tüm ürünlerini listeler.")
    @GetMapping("/my-listings")
    public ResponseEntity<Page<ProductView>> getMyListings(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int pageNo,
            @RequestParam(defaultValue = "20") int pageSize) {
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(productQueryService.getMyListings(user.getId(), pageNo, pageSize));
    }

    // SEARCH ----------------------------------------------------------------------------------------
    @Operation(
            summary = "Search products",
            description = """
                    Kategori, fiyat aralığı, sadece ücretsiz, pazarlık yapılabilir, ürün durumu,
                    sıralama ve pagination ile dinamik ürün arama.
                    
                    Örnek filtre key'leri:
                    - categoryId.eq
                    - price.gte, price.lte
                    - isFree.bool
                    - isNegotiable.bool
                    - productCondition.eq
                    - sort (örn: "createdAt,desc" veya "price,asc")
                    - pageNo, pageSize
                    """
    )
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            description = "Dinamik ürün arama filtreleri",
            content = @Content(
                    mediaType = "application/json",
                    schema = @Schema(implementation = Map.class),
                    examples = @ExampleObject(
                            value = """
                                    {
                                      "pageNo": 0,
                                      "pageSize": 12,
                                    
                                      "categoryId.eq": 1,
                                    
                                      "price.gte": 0,
                                      "price.lte": 500,
                                    
                                      "isFree.bool": false,
                                      "isNegotiable.bool": true,
                                    
                                      "conditionStatus.eq": "NEW",
                                    
                                      "sort": "createdAt,desc"
                                    }
                                    """
                    )
            )
    )
    public ResponseEntity<Page<ProductView>> search(@RequestBody Map<String, Object> filters) {

        Object conditionVal = filters.get("conditionStatus.eq");
        if (conditionVal != null) {
            try {
                ProductCondition condition = ProductCondition.valueOf(conditionVal.toString());
                filters.put("conditionStatus.eq", condition);
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid product condition: " + conditionVal);
            }
        }

        return ResponseEntity.ok(productQueryService.search(filters));
    }

    // CREATE ----------------------------------------------------------------------------------------
    @Operation(summary = "Yeni Ürün Oluştur", description = "Ürün bilgileri ile yeni ürün oluşturur.")
    @PostMapping("/create")
    public RestResponse<Void> createProducts(@Valid @RequestBody ProductCreateRequestDTO dto) {
        return productService.create(dto);
    }

    // UPDATE ----------------------------------------------------------------------------------------
    @Operation(summary = "Ürün güncelle", description = "Ürün bilgilerini günceller, ürün ismi, açıklaması, resimler vb. gibi")
    @PostMapping("/update")
    public RestResponse<Void> updateProducts(@Valid @RequestBody ProductUpdateRequestDTO dto) {
        return productService.update(dto);
    }

    // DELETE ----------------------------------------------------------------------------------------
    @Operation(summary = "Delete product.", description = "Deletes a product by id after verifying user")
    @DeleteMapping
    public RestResponse<Void> deleteProducts(@RequestParam Long productId) {
        return productService.delete(productId);
    }
}
