package com.innohack.innohack_backend.dto.classement;

public record LigneClassementResponse(
        int rang,
        Long soumissionId,
        String projetTitre,
        String equipeNom,
        double moyenne,
        Long inscriptionId,
        String photoEquipeUrl
) {
}