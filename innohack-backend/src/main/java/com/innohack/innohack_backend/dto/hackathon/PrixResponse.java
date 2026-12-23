package com.innohack.innohack_backend.dto.hackathon;

public record PrixResponse(
        int rang,
        String libelle,
        Integer montant,
        String description
) {
}