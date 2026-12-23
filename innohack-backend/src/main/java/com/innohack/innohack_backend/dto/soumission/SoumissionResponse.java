package com.innohack.innohack_backend.dto.soumission;

import java.time.LocalDateTime;

public record SoumissionResponse(
        Long id,
        String titre,
        String description,
        String lienGithub,
        boolean rapportDisponible,
        LocalDateTime dateDepot,
        LocalDateTime dateModification,
        Long inscriptionId,
        String equipeNom,
        String hackathonTitre
) {
}