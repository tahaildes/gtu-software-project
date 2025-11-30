package com.campuslink.backend.common.category.mapper;

import com.campuslink.backend.common.category.dto.response.SubCategoryResponseDTO;
import com.campuslink.backend.common.category.entity.Subcategory;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        uses = {CategoryMapper.class},
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface SubcategoryMapper {

    SubCategoryResponseDTO toDTO(Subcategory entity);
}
