package com.innohack.innohack_backend.dto.externe;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/** Un concours de l'API Kaggle (GET /api/v1/competitions/list). */
@JsonIgnoreProperties(ignoreUnknown = true)
public record KaggleConcours(
        String ref,
        String title,
        String url,
        String deadline,
        String category,
        String reward,
        Integer teamCount
) {
}