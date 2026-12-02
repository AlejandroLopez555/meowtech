package com.MeowTech.tienda_backend.controller;

import com.MeowTech.tienda_backend.dto.ImageOrderRequest;
import com.MeowTech.tienda_backend.dto.ProductDetailDto;
import com.MeowTech.tienda_backend.service.AdminProductImageService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
@Tag(name= "Admin", description = "fotos de productos")
@RestController
@RequestMapping("/api/admin/products/{productId}/images")
@RequiredArgsConstructor
public class AdminProductImageController {

    private final AdminProductImageService imageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDetailDto upload(@PathVariable Long productId,
                                   @RequestParam("files") List<MultipartFile> files) {
        return imageService.addImages(productId, files);
    }

    @PutMapping("/{imageId}/main")
    public ProductDetailDto setMain(@PathVariable Long productId, @PathVariable Long imageId) {
        return imageService.setMain(productId, imageId);
    }

    @PutMapping("/order")
    public ProductDetailDto reorder(@PathVariable Long productId,
                                    @Valid @RequestBody ImageOrderRequest request) {
        return imageService.reorder(productId, request.imageIds());
    }

    @DeleteMapping("/{imageId}")
    public ProductDetailDto delete(@PathVariable Long productId, @PathVariable Long imageId) {
        return imageService.deleteImage(productId, imageId);
    }
}