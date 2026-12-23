package com.innohack.innohack_backend.dto.hackathon;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record HackathonRequest(

        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 150)
        String titre,

        @NotBlank(message = "La description est obligatoire")
        @Size(max = 3000)
        String description,

        @Size(max = 100)
        String theme,

        @Size(max = 500)
        @Pattern(regexp = "^https?://.+", message = "L'image doit etre une adresse http(s)")
        String imageUrl,

        @NotNull(message = "La date de debut est obligatoire")
        LocalDate dateDebut,

        @NotNull(message = "La date limite de depot est obligatoire")
        LocalDate dateLimiteDepot,

        @NotNull(message = "La date de fin est obligatoire")
        LocalDate dateFin,

        @NotEmpty(message = "Il faut au moins un critere d'evaluation")
        List<@Valid CritereRequest> criteres,

        // Facultatif : les prix, dans l'ordre (1er, 2e, 3e...)
        @Size(max = 10, message = "10 prix maximum")
        List<@Valid PrixRequest> prix
) {
}