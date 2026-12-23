package com.innohack.innohack_backend.dto.equipe;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AjoutMembreRequest(

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        String email
) {
}