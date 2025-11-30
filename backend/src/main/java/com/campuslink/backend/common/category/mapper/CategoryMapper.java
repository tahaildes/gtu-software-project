package com.campuslink.backend.common.category.mapper;

import com.campuslink.backend.common.category.dto.response.CategoryResponseDTO;
import com.campuslink.backend.common.category.entity.Category;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface CategoryMapper {

    CategoryResponseDTO toDTO(Category entity);
}
