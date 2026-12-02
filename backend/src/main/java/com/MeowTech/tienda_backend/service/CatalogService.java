package com.MeowTech.tienda_backend.service;

import com.MeowTech.tienda_backend.dto.BrandDto;
import com.MeowTech.tienda_backend.dto.CategoryDto;
import com.MeowTech.tienda_backend.mapper.ProductMapper;
import com.MeowTech.tienda_backend.repository.BrandRepository;
import com.MeowTech.tienda_backend.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductMapper productMapper;

    @Transactional(readOnly = true)
    public List<CategoryDto> getCategories() {
        return categoryRepository.findAll().stream()
                .map(productMapper::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BrandDto> getBrands() {
        return brandRepository.findAll().stream()
                .map(productMapper::toBrandDto)
                .toList();
    }
}