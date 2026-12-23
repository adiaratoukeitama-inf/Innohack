package com.innohack.innohack_backend.dto.auth;

public record UtilisateurResponse(
        Long id,
        String nom,
        String prenom,
        String email,
        String role,
        boolean actif
) {
}