package com.innohack.innohack_backend.dto.juge;

import java.time.LocalDateTime;

public record InvitationJugeResponse(
        Long id,
        String prenom,
        String nom,
        String email,
        String hackathonTitre,
        String lien,
        LocalDateTime dateExpiration,
        String statut,          // EN_ATTENTE, ACCEPTEE ou EXPIREE
        Boolean emailEnvoye     // renseigne seulement a la creation
) {
}