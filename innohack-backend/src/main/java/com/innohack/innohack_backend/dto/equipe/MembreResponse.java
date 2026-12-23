package com.innohack.innohack_backend.dto.equipe;

public record MembreResponse(
        Long id,
        String nom,
        String prenom,
        String email,
        boolean chef
) {
}