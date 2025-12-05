package com.campuslink.backend.common.category.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

import com.campuslink.backend.common.category.dto.response.CategoryResponseDTO;
import com.campuslink.backend.common.category.entity.Category;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface CategoryMapper {

    CategoryResponseDTO toDTO(Category entity);
}
