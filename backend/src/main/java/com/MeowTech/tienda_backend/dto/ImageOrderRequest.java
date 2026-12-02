package com.MeowTech.tienda_backend.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record ImageOrderRequest(
        @NotEmpty(message = "Debes enviar la lista de imágenes")
        List<Long> imageIds
) {
}