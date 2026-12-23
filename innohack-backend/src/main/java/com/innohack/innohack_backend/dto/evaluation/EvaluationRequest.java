package com.innohack.innohack_backend.dto.evaluation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record EvaluationRequest(

        @NotEmpty(message = "Il faut au moins une note")
        List<@Valid NoteRequest> notes
) {
}