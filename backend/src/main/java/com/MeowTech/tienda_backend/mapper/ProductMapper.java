package com.MeowTech.tienda_backend.mapper;

import com.MeowTech.tienda_backend.dto.*;
import com.MeowTech.tienda_backend.model.Brand;
import com.MeowTech.tienda_backend.model.Category;
import com.MeowTech.tienda_backend.model.Product;
import com.MeowTech.tienda_backend.model.ProductImage;
import org.springframework.stereotype.Component;

import java.util.Comparator;

@Component
public class ProductMapper {

    public CategoryDto toCategoryDto(Category category) {
        return new CategoryDto(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getParent() != null ? category.getParent().getId() : null
        );
    }

    public BrandDto toBrandDto(Brand brand) {
        return new BrandDto(brand.getId(), brand.getName());
    }

    // Versión liviana: para las tarjetas del catálogo
    public ProductSummaryDto toSummaryDto(Product product) {
        return new ProductSummaryDto(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getPrice(),
                product.getCategory().getName(),
                product.getBrand() != null ? product.getBrand().getName() : null,
                mainImageUrl(product),
                product.isFeatured()
        );
    }

    // Versión para la tabla del panel de admin
    public AdminProductSummaryDto toAdminSummaryDto(Product product) {
        return new AdminProductSummaryDto(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getPrice(),
                product.getCategory().getName(),
                product.getBrand() != null ? product.getBrand().getName() : null,
                mainImageUrl(product),
                product.isFeatured(),
                product.isActive()
        );
    }

    // Versión completa: para el modal
    public ProductDetailDto toDetailDto(Product product) {
        return new ProductDetailDto(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getPrice(),
                toCategoryDto(product.getCategory()),
                product.getBrand() != null ? toBrandDto(product.getBrand()) : null,
                product.getImages().stream()
                        .sorted(Comparator.comparingInt(ProductImage::getPosition))
                        .map(i -> new ImageDto(i.getId(), i.getUrl(), i.isMain()))
                        .toList(),
                product.getSpecs().stream()
                        .map(s -> new SpecDto(s.getLabel(), s.getValue()))
                        .toList(),
                product.getOptions().stream()
                        .map(o -> new OptionDto(o.getType(), o.getValue(), o.getHexColor()))
                        .toList(),
                product.isFeatured(),
                product.isActive()
        );
    }

    private String mainImageUrl(Product product) {
        return product.getImages().stream()
                .sorted(Comparator.comparing(ProductImage::isMain).reversed()
                        .thenComparingInt(ProductImage::getPosition))
                .map(ProductImage::getUrl)
                .findFirst()
                .orElse(null);
    }
}