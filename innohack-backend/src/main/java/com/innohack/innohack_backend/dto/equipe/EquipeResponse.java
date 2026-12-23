package com.innohack.innohack_backend.dto.equipe;

import java.time.LocalDate;
import java.util.List;

public record EquipeResponse(
        Long id,
        String nom,
        LocalDate dateCreation,
        Long chefId,
        List<MembreResponse> membres,
        int nombreMembres,
        int maxMembres
) {
}