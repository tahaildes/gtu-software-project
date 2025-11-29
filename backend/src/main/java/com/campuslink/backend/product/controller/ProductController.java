package com.campuslink.backend.product.controller;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products API", description = "Ürün Yönetimi İşlemleri")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @Operation(summary = "Yeni Ürün Oluştur", description = "Ürün bilgileri ile yeni ürün oluşturur.")
    @PostMapping("/create")
    public RestResponse<Void> createProducts(@Valid @RequestBody ProductCreateRequestDTO dto, final Category category) {
        return productService.create(dto, category);
    }
}
