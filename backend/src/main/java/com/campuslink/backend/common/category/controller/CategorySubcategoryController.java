package com.campuslink.backend.common.category.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campuslink.backend.common.category.dto.response.CategoryResponseDTO;
import com.campuslink.backend.common.category.dto.response.SubCategoryResponseDTO;
import com.campuslink.backend.common.category.mapper.CategoryMapper;
import com.campuslink.backend.common.category.mapper.SubcategoryMapper;
import com.campuslink.backend.common.category.service.CategoryService;
import com.campuslink.backend.common.category.service.SubcategoryService;
import com.campuslink.backend.utils.response.RestResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/categories")
@Tag(name = "Category API", description = "Kategori ve alt kategori listeleme işlemleri.")
@RequiredArgsConstructor
public class CategorySubcategoryController {

    private final CategoryService categoryService;
    private final SubcategoryService subcategoryService;
    private final CategoryMapper categoryMapper;
    private final SubcategoryMapper subcategoryMapper;

    @Operation(
            summary = "List all categories",
            description = "Returns a list of all active/inactive categories including name, icon and order index."
    )
    @GetMapping
    public RestResponse<List<CategoryResponseDTO>> getCategories() {
        List<CategoryResponseDTO> data = categoryService.findAll()
                .stream()
                .map(categoryMapper::toDTO)
                .toList();
        
        return RestResponse.success(data, "Categories retrieved successfully.");
    }

    @Operation(
            summary = "List all subcategories",
            description = "Returns all subcategories along with the parent category information."
    )
    @GetMapping("/subcategories")
    public RestResponse<List<SubCategoryResponseDTO>> getSubcategories() {
        List<SubCategoryResponseDTO> data = subcategoryService.findAll()
                .stream()
                .map(subcategoryMapper::toDTO)
                .toList();

        return RestResponse.success(data, "Subcategories retrieved successfully.");
    }
}
