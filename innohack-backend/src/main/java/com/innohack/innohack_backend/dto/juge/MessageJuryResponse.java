package com.innohack.innohack_backend.dto.juge;

import java.time.LocalDateTime;

public record MessageJuryResponse(
        Long id,
        String contenu,
        LocalDateTime dateEnvoi,
        Long auteurId,
        String auteurPrenom,
        String auteurNom
) {
}