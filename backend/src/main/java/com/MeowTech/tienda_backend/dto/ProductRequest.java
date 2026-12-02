package com.MeowTech.tienda_backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public record ProductRequest(
        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 150, message = "El nombre no puede pasar de 150 caracteres")
        String name,

        @Size(max = 5000, message = "La descripción no puede pasar de 5000 caracteres")
        String description,

        @NotNull(message = "El precio es obligatorio")
        @Positive(message = "El precio debe ser mayor que 0")
        @Digits(integer = 8, fraction = 2, message = "Precio inválido (máximo 2 decimales)")
        BigDecimal price,

        @NotNull(message = "La categoría es obligatoria")
        Long categoryId,

        Long brandId,        // opcional

        Boolean active,      // si no se envía, queda activo
        Boolean featured,    // si no se envía, queda sin destacar

        @Valid List<SpecRequest> specs,        // opcional
        @Valid List<OptionRequest> options     // opcional
) {
}