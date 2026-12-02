package com.MeowTech.tienda_backend.dto;

public record CategoryDto(Long id, String name, String slug, Long parentId) {
}