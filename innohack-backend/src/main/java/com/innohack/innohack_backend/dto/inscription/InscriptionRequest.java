package com.innohack.innohack_backend.dto.inscription;

import jakarta.validation.constraints.NotNull;

public record InscriptionRequest(

        @NotNull(message = "L'equipe est obligatoire")
        Long equipeId,

        @NotNull(message = "Le hackathon est obligatoire")
        Long hackathonId
) {
}