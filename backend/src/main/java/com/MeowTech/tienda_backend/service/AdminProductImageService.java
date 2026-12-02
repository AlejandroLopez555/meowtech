package com.MeowTech.tienda_backend.service;

import com.MeowTech.tienda_backend.dto.ProductDetailDto;
import com.MeowTech.tienda_backend.exception.BadRequestException;
import com.MeowTech.tienda_backend.exception.ResourceNotFoundException;
import com.MeowTech.tienda_backend.mapper.ProductMapper;
import com.MeowTech.tienda_backend.model.Product;
import com.MeowTech.tienda_backend.model.ProductImage;
import com.MeowTech.tienda_backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.HashSet;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminProductImageService {

    private static final int MAX_IMAGES = 8;

    private final ProductRepository productRepository;
    private final FileStorageService fileStorageService;
    private final ProductMapper productMapper;

    @Transactional
    public ProductDetailDto addImages(Long productId, List<MultipartFile> files) {
        Product product = findProduct(productId);

        if (files == null || files.isEmpty()) {
            throw new BadRequestException("Debes enviar al menos una imagen");
        }
        if (product.getImages().size() + files.size() > MAX_IMAGES) {
            throw new BadRequestException("Máximo " + MAX_IMAGES + " imágenes por producto");
        }

        // Primero se validan todas, para no dejar archivos guardados a medias
        files.forEach(fileStorageService::validate);

        boolean hasMain = product.getImages().stream().anyMatch(ProductImage::isMain);
        int position = product.getImages().stream()
                .mapToInt(ProductImage::getPosition).max().orElse(-1) + 1;

        for (MultipartFile file : files) {
            ProductImage image = new ProductImage();
            image.setUrl(fileStorageService.store(file));
            image.setPosition(position++);
            image.setMain(!hasMain);   // la primera foto del producto queda como principal
            hasMain = true;
            image.setProduct(product);
            product.getImages().add(image);
        }

        // saveAndFlush hace que las imágenes nuevas reciban su id antes de armar la respuesta
        productRepository.saveAndFlush(product);
        return productMapper.toDetailDto(product);
    }

    @Transactional
    public ProductDetailDto deleteImage(Long productId, Long imageId) {
        Product product = findProduct(productId);

        ProductImage image = product.getImages().stream()
                .filter(i -> i.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Imagen no encontrada: " + imageId));

        product.getImages().remove(image);   // orphanRemoval la borra de la base

        // Si borraste la principal, la siguiente en orden pasa a serlo
        if (image.isMain()) {
            product.getImages().stream()
                    .min(Comparator.comparingInt(ProductImage::getPosition))
                    .ifPresent(i -> i.setMain(true));
        }

        productRepository.saveAndFlush(product);
        fileStorageService.delete(image.getUrl());

        return productMapper.toDetailDto(product);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + id));
    }
    @Transactional
    public ProductDetailDto setMain(Long productId, Long imageId) {
        Product product = findProduct(productId);

        ProductImage target = product.getImages().stream()
                .filter(i -> i.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Imagen no encontrada: " + imageId));

        product.getImages().forEach(i -> i.setMain(i == target));

        productRepository.saveAndFlush(product);
        return productMapper.toDetailDto(product);
    }

    @Transactional
    public ProductDetailDto reorder(Long productId, List<Long> imageIds) {
        Product product = findProduct(productId);

        Map<Long, ProductImage> byId = product.getImages().stream()
                .collect(Collectors.toMap(ProductImage::getId, i -> i));

        // Debe venir exactamente el mismo conjunto de fotos del producto, sin repetidas
        if (imageIds.size() != byId.size() || !byId.keySet().equals(new HashSet<>(imageIds))) {
            throw new BadRequestException(
                    "La lista debe contener exactamente las imágenes del producto, sin repetir");
        }

        for (int i = 0; i < imageIds.size(); i++) {
            byId.get(imageIds.get(i)).setPosition(i);
        }

        productRepository.saveAndFlush(product);
        return productMapper.toDetailDto(product);
    }
}
