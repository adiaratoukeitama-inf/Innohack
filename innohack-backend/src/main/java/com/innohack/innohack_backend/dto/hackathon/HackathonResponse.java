package com.innohack.innohack_backend.dto.hackathon;

import com.innohack.innohack_backend.enums.StatutHackathon;

import java.time.LocalDate;
import java.util.List;

public record HackathonResponse(
        Long id,
        String titre,
        String description,
        String theme,
        String imageUrl,
        LocalDate dateDebut,
        LocalDate dateLimiteDepot,
        LocalDate dateFin,
        StatutHackathon statut,
        List<CritereResponse> criteres,
        List<PrixResponse> prix,
        long cagnotte,
        long nombreEquipes,
        int nombreJuges
) {
}