package com.MeowTech.tienda_backend.dto;

import com.MeowTech.tienda_backend.model.OptionType;

public record OptionDto(OptionType type, String value, String hexColor) {
}