package com.innohack.innohack_backend.dto.hackathon;

public record StatistiquesResponse(
        long hackathons,
        long inscriptions,
        long projetsDeposes
) {
}