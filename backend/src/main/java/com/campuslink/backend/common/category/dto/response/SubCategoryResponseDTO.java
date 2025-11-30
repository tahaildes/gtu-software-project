package com.campuslink.backend.common.category.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubCategoryResponseDTO {

    private Long id;
    private CategoryResponseDTO category;
    private String name;
    private String description;
    private Integer orderIndex;
    private Boolean isActive;
}
