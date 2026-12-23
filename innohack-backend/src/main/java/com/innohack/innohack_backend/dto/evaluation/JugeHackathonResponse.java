package com.innohack.innohack_backend.dto.evaluation;

import com.innohack.innohack_backend.enums.StatutHackathon;

import java.time.LocalDate;

public record JugeHackathonResponse(
        Long id,
        String titre,
        StatutHackathon statut,
        LocalDate dateFin,
        long nombreProjets,
        long projetsNotes
) {
}