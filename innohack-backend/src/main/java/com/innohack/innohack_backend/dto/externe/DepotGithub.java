package com.innohack.innohack_backend.dto.externe;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;

/** Les champs utiles de la reponse de GitHub (GET /repos/{proprietaire}/{depot}). */
@JsonIgnoreProperties(ignoreUnknown = true)
public record DepotGithub(
        @JsonProperty("full_name") String nomComplet,
        String description,
        @JsonProperty("html_url") String url,
        @JsonProperty("language") String langage,
        @JsonProperty("stargazers_count") int etoiles,
        @JsonProperty("forks_count") int forks,
        @JsonProperty("pushed_at") Instant dernierPush,
        @JsonProperty("created_at") Instant creation
) {
}