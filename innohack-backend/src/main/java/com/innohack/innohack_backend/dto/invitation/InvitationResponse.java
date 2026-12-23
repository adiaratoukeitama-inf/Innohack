package com.innohack.innohack_backend.dto.invitation;

import java.time.LocalDateTime;

public record InvitationResponse(
        String lien,
        String token,
        LocalDateTime dateExpiration
) {
}