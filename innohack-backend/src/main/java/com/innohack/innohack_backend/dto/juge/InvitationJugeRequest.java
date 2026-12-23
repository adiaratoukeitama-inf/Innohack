package com.innohack.innohack_backend.dto.juge;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InvitationJugeRequest(

        @NotBlank(message = "Le prenom est obligatoire")
        @Size(max = 80)
        String prenom,

        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 80)
        String nom,

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        String email,

        // Facultatif : le hackathon dont le juge fera partie
        Long hackathonId
) {
}