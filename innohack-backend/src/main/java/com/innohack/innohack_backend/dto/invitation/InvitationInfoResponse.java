package com.innohack.innohack_backend.dto.invitation;

import java.time.LocalDateTime;

public record InvitationInfoResponse(
        Long equipeId,
        String nomEquipe,
        String nomChef,
        int nombreMembres,
        int maxMembres,
        LocalDateTime dateExpiration,
        boolean valide
) {
}