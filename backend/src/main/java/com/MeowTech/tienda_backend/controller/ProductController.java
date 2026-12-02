package com.MeowTech.tienda_backend.controller;

import com.MeowTech.tienda_backend.dto.ProductDetailDto;
import com.MeowTech.tienda_backend.dto.ProductSummaryDto;
import com.MeowTech.tienda_backend.service.ProductService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
@Tag(name = "Catalogo publico")
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public Page<ProductSummaryDto> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean featured,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return productService.getProducts(category, brandId, q, minPrice, maxPrice, featured, pageable);
    }

    @GetMapping("/{slug}")
    public ProductDetailDto detail(@PathVariable String slug) {
        return productService.getProductBySlug(slug);
    }
}