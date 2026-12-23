package com.innohack.innohack_backend.dto.soumission;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SoumissionRequest(

        @NotBlank(message = "Le titre du projet est obligatoire")
        @Size(max = 150)
        String titre,

        @NotBlank(message = "La description est obligatoire")
        @Size(max = 3000)
        String description,

        @NotBlank(message = "Le lien GitHub est obligatoire")
        @Pattern(regexp = "^https://github\\.com/.+", message = "Le lien doit commencer par https://github.com/")
        String lienGithub
) {
}