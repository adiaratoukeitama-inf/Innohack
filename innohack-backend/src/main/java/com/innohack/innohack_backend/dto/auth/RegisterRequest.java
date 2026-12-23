package com.innohack.innohack_backend.dto.auth;

import com.innohack.innohack_backend.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 80)
        String nom,

        @NotBlank(message = "Le prenom est obligatoire")
        @Size(max = 80)
        String prenom,

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        String email,

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caracteres")
        String motDePasse,

        @NotNull(message = "Le role est obligatoire")
        Role role
) {
}