package com.innohack.innohack_backend.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfilRequest(

        @NotBlank(message = "Le prenom est obligatoire")
        @Size(max = 80, message = "80 caracteres maximum")
        String prenom,

        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 80, message = "80 caracteres maximum")
        String nom
) {
}