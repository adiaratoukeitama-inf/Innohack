package com.innohack.innohack_backend.dto.hackathon;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record PrixRequest(

        @NotBlank(message = "Le libelle du prix est obligatoire")
        @Size(max = 100)
        String libelle,

        @PositiveOrZero(message = "Le montant ne peut pas etre negatif")
        Integer montant,

        @Size(max = 255)
        String description
) {
}