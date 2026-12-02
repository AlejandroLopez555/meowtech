package com.MeowTech.tienda_backend.service;

import com.MeowTech.tienda_backend.dto.CategoryDto;
import com.MeowTech.tienda_backend.dto.CategoryRequest;
import com.MeowTech.tienda_backend.exception.BadRequestException;
import com.MeowTech.tienda_backend.exception.ConflictException;
import com.MeowTech.tienda_backend.exception.ResourceNotFoundException;
import com.MeowTech.tienda_backend.mapper.ProductMapper;
import com.MeowTech.tienda_backend.model.Category;
import com.MeowTech.tienda_backend.repository.CategoryRepository;
import com.MeowTech.tienda_backend.repository.ProductRepository;
import com.MeowTech.tienda_backend.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Transactional
    public CategoryDto create(CategoryRequest request) {
        String name = request.name().trim();
        String slug = SlugUtils.toSlug(name);

        if (slug.isBlank()) {
            throw new BadRequestException("El nombre debe contener letras o números");
        }
        if (categoryRepository.existsByNameIgnoreCase(name) || categoryRepository.existsBySlug(slug)) {
            throw new ConflictException("Ya existe una categoría con ese nombre");
        }

        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setParent(resolveParent(request.parentId(), null));

        return productMapper.toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public CategoryDto update(Long id, CategoryRequest request) {
        Category category = findOrThrow(id);

        String name = request.name().trim();
        String slug = SlugUtils.toSlug(name);

        if (slug.isBlank()) {
            throw new BadRequestException("El nombre debe contener letras o números");
        }
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)
                || categoryRepository.existsBySlugAndIdNot(slug, id)) {
            throw new ConflictException("Ya existe una categoría con ese nombre");
        }
        if (request.parentId() != null && categoryRepository.existsByParentId(id)) {
            throw new BadRequestException("Esta categoría tiene subcategorías, no puede ser subcategoría de otra");
        }

        category.setName(name);
        category.setSlug(slug);
        category.setParent(resolveParent(request.parentId(), id));

        return productMapper.toCategoryDto(category);
    }

    @Transactional
    public void delete(Long id) {
        Category category = findOrThrow(id);

        if (categoryRepository.existsByParentId(id)) {
            throw new ConflictException("No se puede eliminar: tiene subcategorías");
        }
        if (productRepository.existsByCategoryId(id)) {
            throw new ConflictException("No se puede eliminar: tiene productos asociados");
        }

        categoryRepository.delete(category);
    }

    private Category findOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada: " + id));
    }

    private Category resolveParent(Long parentId, Long selfId) {
        if (parentId == null) {
            return null;
        }
        if (parentId.equals(selfId)) {
            throw new BadRequestException("Una categoría no puede ser su propio padre");
        }

        Category parent = findOrThrow(parentId);
        if (parent.getParent() != null) {
            throw new BadRequestException("Solo se permiten dos niveles: categoría y subcategoría");
        }
        return parent;
    }
}