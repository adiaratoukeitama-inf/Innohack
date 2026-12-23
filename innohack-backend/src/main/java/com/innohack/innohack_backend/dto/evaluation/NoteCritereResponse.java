package com.innohack.innohack_backend.dto.evaluation;

public record NoteCritereResponse(
        Long critereId,
        String libelle,
        double coefficient,
        Double note,          // null si le juge n'a pas encore note ce critere
        String commentaire
) {
}