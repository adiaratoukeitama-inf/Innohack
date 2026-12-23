package com.innohack.innohack_backend.dto.hackathon;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CritereRequest(

        @NotBlank(message = "Le libelle du critere est obligatoire")
        @Size(max = 100)
        String libelle,

        @Positive(message = "Le coefficient doit etre superieur a 0")
        double coefficient
) {
}