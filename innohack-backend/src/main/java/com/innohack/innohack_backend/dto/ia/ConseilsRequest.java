package com.innohack.innohack_backend.dto.ia;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Le brouillon de l'etudiant, pas encore depose. */
public record ConseilsRequest(

        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 150)
        String titre,

        @NotBlank(message = "La description est obligatoire")
        @Size(min = 50, max = 3000, message = "La description doit faire entre 50 et 3000 caracteres")
        String description
) {
}