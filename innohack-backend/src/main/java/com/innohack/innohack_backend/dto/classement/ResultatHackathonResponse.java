package com.innohack.innohack_backend.dto.classement;

import com.innohack.innohack_backend.dto.hackathon.PrixResponse;

import java.time.LocalDate;
import java.util.List;

public record ResultatHackathonResponse(
        Long id,
        String titre,
        String theme,
        String imageUrl,
        LocalDate dateFin,
        long nombreEquipes,
        int nombreProjetsClasses,
        List<LigneClassementResponse> podium,
        List<PrixResponse> prix,
        long cagnotte
) {
}