package com.MeowTech.tienda_backend.controller;

import com.MeowTech.tienda_backend.dto.BrandDto;
import com.MeowTech.tienda_backend.dto.CategoryDto;
import com.MeowTech.tienda_backend.service.CatalogService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
@Tag(name ="Catalogo publico")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return catalogService.getCategories();
    }

    @GetMapping("/brands")
    public List<BrandDto> brands() {
        return catalogService.getBrands();
    }
}