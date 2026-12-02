package com.MeowTech.tienda_backend.repository;

import com.MeowTech.tienda_backend.model.Category;
import com.MeowTech.tienda_backend.model.Product;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

public final class ProductSpecs {

    private ProductSpecs() {
    }

    public static Specification<Product> isActive() {
        return (root, query, cb) -> cb.isTrue(root.get("active"));
    }

    // Coincide con la categoría o con su padre (así "Componentes PC" incluye "Tarjetas gráficas")
    public static Specification<Product> hasCategory(String slug) {
        return (root, query, cb) -> {
            Join<Product, Category> category = root.join("category");
            Join<Category, Category> parent = category.join("parent", JoinType.LEFT);
            return cb.or(
                    cb.equal(category.get("slug"), slug),
                    cb.equal(parent.get("slug"), slug)
            );
        };
    }

    public static Specification<Product> hasBrand(Long brandId) {
        return (root, query, cb) -> cb.equal(root.get("brand").get("id"), brandId);
    }

    public static Specification<Product> nameContains(String text) {
        return (root, query, cb) ->
                cb.like(cb.lower(root.get("name")), "%" + text.toLowerCase() + "%");
    }

    public static Specification<Product> priceFrom(BigDecimal min) {
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("price"), min);
    }

    public static Specification<Product> priceUpTo(BigDecimal max) {
        return (root, query, cb) -> cb.lessThanOrEqualTo(root.get("price"), max);
    }
    public static Specification<Product> hasActive(boolean active) {
        return (root, query, cb) -> cb.equal(root.get("active"), active);
    }
    public static Specification<Product> isFeatured() {
        return (root, query, cb) -> cb.isTrue(root.get("featured"));
    }
}