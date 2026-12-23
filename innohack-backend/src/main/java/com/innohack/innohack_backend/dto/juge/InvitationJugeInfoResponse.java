package com.innohack.innohack_backend.dto.juge;

public record InvitationJugeInfoResponse(
        String prenom,
        String nom,
        String email,
        String hackathonTitre,
        boolean valide
) {
}