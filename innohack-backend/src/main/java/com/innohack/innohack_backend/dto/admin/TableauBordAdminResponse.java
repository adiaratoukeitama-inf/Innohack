package com.innohack.innohack_backend.dto.admin;

import java.util.List;

public record TableauBordAdminResponse(
        long hackathonsActifs,
        long demandesEnAttente,
        long juges,
        long projetsDeposes,
        List<SuiviHackathonResponse> suivi
) {
}