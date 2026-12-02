package com.MeowTech.tienda_backend.service;
import com.MeowTech.tienda_backend.model.ProductImage;
import java.util.List;
import com.MeowTech.tienda_backend.dto.OptionRequest;
import com.MeowTech.tienda_backend.dto.ProductDetailDto;
import com.MeowTech.tienda_backend.dto.ProductRequest;
import com.MeowTech.tienda_backend.dto.SpecRequest;
import com.MeowTech.tienda_backend.exception.BadRequestException;
import com.MeowTech.tienda_backend.exception.ResourceNotFoundException;
import com.MeowTech.tienda_backend.mapper.ProductMapper;
import com.MeowTech.tienda_backend.model.OptionType;
import com.MeowTech.tienda_backend.model.Product;
import com.MeowTech.tienda_backend.model.ProductOption;
import com.MeowTech.tienda_backend.model.ProductSpec;
import com.MeowTech.tienda_backend.repository.BrandRepository;
import com.MeowTech.tienda_backend.repository.CategoryRepository;
import com.MeowTech.tienda_backend.repository.ProductRepository;
import com.MeowTech.tienda_backend.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.MeowTech.tienda_backend.dto.AdminProductSummaryDto;
import com.MeowTech.tienda_backend.repository.ProductSpecs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
@Service
@RequiredArgsConstructor
public class AdminProductService {

    private final FileStorageService fileStorageService;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductMapper productMapper;

    @Transactional(readOnly = true)
    public ProductDetailDto getById(Long id) {
        return productMapper.toDetailDto(findOrThrow(id));
    }

    @Transactional
    public ProductDetailDto create(ProductRequest request) {
        Product product = new Product();
        String name = request.name().trim();

        product.setName(name);
        product.setSlug(uniqueSlug(name, null));
        applyRequest(product, request);

        return productMapper.toDetailDto(productRepository.save(product));
    }

    @Transactional
    public ProductDetailDto update(Long id, ProductRequest request) {
        Product product = findOrThrow(id);
        String name = request.name().trim();

        if (!name.equals(product.getName())) {
            product.setName(name);
            product.setSlug(uniqueSlug(name, id));
        }
        applyRequest(product, request);

        return productMapper.toDetailDto(product);
    }

    @Transactional
    public void delete(Long id) {
        Product product = findOrThrow(id);
        List<String> urls = product.getImages().stream().map(ProductImage::getUrl).toList();

        productRepository.delete(product);
        productRepository.flush();

        urls.forEach(fileStorageService::delete);
    }

    private Product findOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + id));
    }

    // Copia los datos del request al producto (sirve para crear y para editar)
    private void applyRequest(Product product, ProductRequest request) {
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setActive(request.active() == null || request.active());
        product.setFeatured(Boolean.TRUE.equals(request.featured()));

        product.setCategory(categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Categoría no encontrada: " + request.categoryId())));

        if (request.brandId() != null) {
            product.setBrand(brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Marca no encontrada: " + request.brandId())));
        } else {
            product.setBrand(null);
        }

        // Specs y opciones se reemplazan completas por las que llegan en el request
        product.getSpecs().clear();
        if (request.specs() != null) {
            for (SpecRequest s : request.specs()) {
                ProductSpec spec = new ProductSpec();
                spec.setLabel(s.label().trim());
                spec.setValue(s.value().trim());
                spec.setProduct(product);
                product.getSpecs().add(spec);
            }
        }

        product.getOptions().clear();
        if (request.options() != null) {
            for (OptionRequest o : request.options()) {
                ProductOption option = new ProductOption();
                option.setType(o.type());
                option.setValue(o.value().trim());
                option.setHexColor(o.type() == OptionType.COLOR ? o.hexColor() : null);
                option.setProduct(product);
                product.getOptions().add(option);
            }
        }
    }

    // Genera "xiaomi-pad-6" y, si ya existe, "xiaomi-pad-6-2", "xiaomi-pad-6-3"...
    private String uniqueSlug(String name, Long selfId) {
        String base = SlugUtils.toSlug(name);
        if (base.isBlank()) {
            throw new BadRequestException("El nombre debe contener letras o números");
        }

        String slug = base;
        int counter = 2;
        while (slugTaken(slug, selfId)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }

    private boolean slugTaken(String slug, Long selfId) {
        return selfId == null
                ? productRepository.existsBySlug(slug)
                : productRepository.existsBySlugAndIdNot(slug, selfId);
    }
    @Transactional(readOnly = true)
    public Page<AdminProductSummaryDto> list(String category, Long brandId, String q,
                                             Boolean active, Pageable pageable) {

        Specification<Product> spec = Specification.unrestricted();

        if (category != null && !category.isBlank()) {
            spec = spec.and(ProductSpecs.hasCategory(category));
        }
        if (brandId != null) {
            spec = spec.and(ProductSpecs.hasBrand(brandId));
        }
        if (q != null && !q.isBlank()) {
            spec = spec.and(ProductSpecs.nameContains(q));
        }
        if (active != null) {
            spec = spec.and(ProductSpecs.hasActive(active));
        }

        return productRepository.findAll(spec, pageable)
                .map(productMapper::toAdminSummaryDto);
    }
}
