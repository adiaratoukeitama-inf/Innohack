package com.innohack.innohack_backend.dto.evaluation;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NoteRequest(

        @NotNull(message = "Le critere est obligatoire")
        Long critereId,

        @NotNull(message = "La note est obligatoire")
        @DecimalMin(value = "0.0", message = "La note doit etre entre 0 et 20")
        @DecimalMax(value = "20.0", message = "La note doit etre entre 0 et 20")
        Double note,

        @Size(max = 1000)
        String commentaire
) {
}