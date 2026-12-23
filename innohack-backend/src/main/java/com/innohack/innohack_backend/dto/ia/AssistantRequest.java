package com.innohack.innohack_backend.dto.ia;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AssistantRequest(

        @NotBlank(message = "La question est vide")
        @Size(max = 1000, message = "1000 caracteres maximum")
        String question,

        // Les derniers echanges, pour que l'assistant suive la conversation
        @Size(max = 10)
        List<@Valid Echange> historique
) {

    public record Echange(
            @NotBlank String role,          // "utilisateur" ou "assistant"
            @NotBlank @Size(max = 4000) String contenu
    ) {
    }
}