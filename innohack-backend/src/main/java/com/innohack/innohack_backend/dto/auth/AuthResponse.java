package com.innohack.innohack_backend.dto.auth;

public record AuthResponse(
        String token,
        Long id,
        String nom,
        String prenom,
        String email,
        String role
) {
}