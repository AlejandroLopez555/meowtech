package com.MeowTech.tienda_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SpecRequest(
        @NotBlank(message = "La etiqueta es obligatoria")
        @Size(max = 100, message = "La etiqueta no puede pasar de 100 caracteres")
        String label,

        @NotBlank(message = "El valor es obligatorio")
        @Size(max = 255, message = "El valor no puede pasar de 255 caracteres")
        String value
) {
}
