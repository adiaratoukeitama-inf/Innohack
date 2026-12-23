package com.innohack.innohack_backend.dto.ia;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

/** Les champs utiles de la reponse de Groq. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ReponseGroq(List<Choix> choices) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Choix(MessageIa message) {
    }

    /** Le texte de la premiere reponse, ou null. */
    public String texte() {
        if (choices == null || choices.isEmpty() || choices.getFirst().message() == null) {
            return null;
        }
        return choices.getFirst().message().content();
    }
}