package com.innohack.innohack_backend.dto.externe;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/** Reponse de https://devpost.com/api/hackathons (seulement les champs utiles). */
@JsonIgnoreProperties(ignoreUnknown = true)
public record DevpostReponse(List<Hackathon> hackathons) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Hackathon(
            String title,
            String url,
            @JsonProperty("thumbnail_url") String miniature,
            @JsonProperty("organization_name") String organisateur,
            List<Theme> themes,
            @JsonProperty("prize_amount") String prix,
            @JsonProperty("registrations_count") Integer inscrits,
            @JsonProperty("time_left_to_submission") String tempsRestant
    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Theme(String name) {
    }
}