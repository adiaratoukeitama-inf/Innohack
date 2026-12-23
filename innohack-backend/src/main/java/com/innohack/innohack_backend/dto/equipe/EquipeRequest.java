package com.innohack.innohack_backend.dto.equipe;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record EquipeRequest(

        @NotBlank(message = "Le nom de l'equipe est obligatoire")
        @Size(max = 100)
        String nom,

        // Facultatif : le chef peut aussi inviter plus tard par lien
        List<@NotBlank @Email(message = "Email de membre invalide") String> emailsMembres
) {
}