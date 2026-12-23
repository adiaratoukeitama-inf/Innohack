package com.innohack.innohack_backend.dto.evaluation;

import java.time.LocalDateTime;

public record ProjetAEvaluerResponse(
        Long soumissionId,
        String titre,
        String equipeNom,
        LocalDateTime dateDepot,
        boolean note
) {
}