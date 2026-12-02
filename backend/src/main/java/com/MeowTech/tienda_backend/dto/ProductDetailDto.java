package com.MeowTech.tienda_backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductDetailDto(
        Long id,
        String name,
        String slug,
        String description,
        BigDecimal price,
        CategoryDto category,
        BrandDto brand,
        List<ImageDto> images,
        List<SpecDto> specs,
        List<OptionDto> options,
        boolean featured,
        boolean active
) {
}