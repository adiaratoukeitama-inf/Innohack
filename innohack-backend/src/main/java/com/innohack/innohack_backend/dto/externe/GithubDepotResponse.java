package com.innohack.innohack_backend.dto.externe;

import java.time.Instant;
import java.util.Map;

public record GithubDepotResponse(
        boolean disponible,
        String message,              // explication si les infos ne sont pas disponibles
        String nomComplet,
        String description,
        String url,
        String langagePrincipal,
        Map<String, Double> langages, // langage -> pourcentage du code
        int etoiles,
        int forks,
        long commits,
        Instant dernierPush,
        Instant creation
) {

    public static GithubDepotResponse indisponible(String message) {
        return new GithubDepotResponse(false, message, null, null, null, null, Map.of(), 0, 0, 0, null, null);
    }
}