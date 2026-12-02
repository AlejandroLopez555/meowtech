package com.MeowTech.tienda_backend.dto;

import com.MeowTech.tienda_backend.model.OptionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record OptionRequest(
        @NotNull(message = "El tipo es obligatorio")
        OptionType type,

        @NotBlank(message = "El valor es obligatorio")
        @Size(max = 100, message = "El valor no puede pasar de 100 caracteres")
        String value,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "El color debe tener formato #RRGGBB")
        String hexColor
) {
}