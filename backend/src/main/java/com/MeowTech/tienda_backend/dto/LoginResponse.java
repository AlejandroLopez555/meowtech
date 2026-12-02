package com.MeowTech.tienda_backend.dto;

public record LoginResponse(String token, String username, String role) {
}