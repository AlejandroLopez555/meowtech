package com.MeowTech.tienda_backend.service;

import com.MeowTech.tienda_backend.dto.BrandDto;
import com.MeowTech.tienda_backend.dto.BrandRequest;
import com.MeowTech.tienda_backend.exception.ConflictException;
import com.MeowTech.tienda_backend.exception.ResourceNotFoundException;
import com.MeowTech.tienda_backend.mapper.ProductMapper;
import com.MeowTech.tienda_backend.model.Brand;
import com.MeowTech.tienda_backend.repository.BrandRepository;
import com.MeowTech.tienda_backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminBrandService {

    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Transactional
    public BrandDto create(BrandRequest request) {
        String name = request.name().trim();

        if (brandRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Ya existe una marca con ese nombre");
        }

        Brand brand = new Brand();
        brand.setName(name);

        return productMapper.toBrandDto(brandRepository.save(brand));
    }

    @Transactional
    public BrandDto update(Long id, BrandRequest request) {
        Brand brand = findOrThrow(id);
        String name = request.name().trim();

        if (brandRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ConflictException("Ya existe una marca con ese nombre");
        }

        brand.setName(name);

        return productMapper.toBrandDto(brand);
    }

    @Transactional
    public void delete(Long id) {
        Brand brand = findOrThrow(id);

        if (productRepository.existsByBrandId(id)) {
            throw new ConflictException("No se puede eliminar: tiene productos asociados");
        }

        brandRepository.delete(brand);
    }

    private Brand findOrThrow(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marca no encontrada: " + id));
    }
}