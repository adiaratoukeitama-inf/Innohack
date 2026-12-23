package com.innohack.innohack_backend.dto.admin;

import com.innohack.innohack_backend.enums.StatutHackathon;

import java.time.LocalDate;

public record SuiviHackathonResponse(
        Long id,
        String titre,
        StatutHackathon statut,
        LocalDate dateDebut,
        LocalDate dateFin,
        long equipes,
        long demandesEnAttente,
        int juges,
        long projetsDeposes,
        long evaluationsFaites,
        long evaluationsAttendues
) {
}