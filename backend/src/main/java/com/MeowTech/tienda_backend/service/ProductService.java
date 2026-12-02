package com.MeowTech.tienda_backend.service;

import com.MeowTech.tienda_backend.dto.ProductDetailDto;
import com.MeowTech.tienda_backend.dto.ProductSummaryDto;
import com.MeowTech.tienda_backend.exception.ResourceNotFoundException;
import com.MeowTech.tienda_backend.mapper.ProductMapper;
import com.MeowTech.tienda_backend.model.Product;
import com.MeowTech.tienda_backend.repository.ProductRepository;
import com.MeowTech.tienda_backend.repository.ProductSpecs;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Transactional(readOnly = true)
    public Page<ProductSummaryDto> getProducts(String category, Long brandId, String q,
                                               BigDecimal minPrice, BigDecimal maxPrice,
                                               Boolean featured, Pageable pageable) {

        Specification<Product> spec = Specification.unrestricted();
        spec = spec.and(ProductSpecs.isActive());

        if (category != null && !category.isBlank()) {
            spec = spec.and(ProductSpecs.hasCategory(category));
        }
        if (brandId != null) {
            spec = spec.and(ProductSpecs.hasBrand(brandId));
        }
        if (q != null && !q.isBlank()) {
            spec = spec.and(ProductSpecs.nameContains(q));
        }
        if (minPrice != null) {
            spec = spec.and(ProductSpecs.priceFrom(minPrice));
        }
        if (maxPrice != null) {
            spec = spec.and(ProductSpecs.priceUpTo(maxPrice));
        }
        if (Boolean.TRUE.equals(featured)) {
            spec = spec.and(ProductSpecs.isFeatured());
        }

        return productRepository.findAll(spec, pageable)
                .map(productMapper::toSummaryDto);
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProductBySlug(String slug) {
        return productRepository.findBySlugAndActiveTrue(slug)
                .map(productMapper::toDetailDto)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + slug));
    }
}