package com.MeowTech.tienda_backend.dto;

import java.math.BigDecimal;

public record ProductSummaryDto(
        Long id,
        String name,
        String slug,
        BigDecimal price,
        String categoryName,
        String brandName,
        String mainImageUrl,
        boolean featured
) {
}