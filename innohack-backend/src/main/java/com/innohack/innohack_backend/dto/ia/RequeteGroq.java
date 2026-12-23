package com.innohack.innohack_backend.dto.ia;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/** Corps envoye a POST /chat/completions. */
public record RequeteGroq(
        String model,
        List<MessageIa> messages,
        double temperature,
        @JsonProperty("max_tokens") int maxTokens
) {
}