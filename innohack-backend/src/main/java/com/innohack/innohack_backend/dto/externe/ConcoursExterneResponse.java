package com.innohack.innohack_backend.dto.externe;

import java.util.List;

public record ConcoursExterneResponse(
        String source,          // "Devpost" ou "Kaggle"
        String titre,
        String url,             // la page du concours, sur son site d'origine
        String image,
        String organisateur,
        List<String> themes,
        String recompense,
        String tempsRestant,    // texte fourni par Devpost (en anglais)
        String dateLimite,      // date fournie par Kaggle
        Integer participants
) {
}