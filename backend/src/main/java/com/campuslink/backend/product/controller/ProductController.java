package com.campuslink.backend.product.controller;

import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products API", description = "Ürün Yönetimi İşlemleri")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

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
    @Operation(
            summary = "Delete product.",
            description = "Deletes a product by id after verifying user"
    )
    @DeleteMapping
    public RestResponse<Void> deleteProducts(@RequestParam Long productId, Long userId) {
        return productService.delete(productId, userId);
    }


}
