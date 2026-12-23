package com.innohack.innohack_backend.dto.inscription;

import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.enums.StatutInscription;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record InscriptionResponse(
        Long id,
        LocalDateTime dateInscription,
        StatutInscription statutInscription,
        String motifRefus,
        Long hackathonId,
        String hackathonTitre,
        StatutHackathon statutHackathon,
        LocalDate dateLimiteDepot,
        Long equipeId,
        String equipeNom,
        int nombreMembres,
        boolean projetDepose,
        Long soumissionId
) {
}