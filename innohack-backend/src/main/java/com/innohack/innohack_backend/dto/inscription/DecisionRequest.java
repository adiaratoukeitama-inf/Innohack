package com.innohack.innohack_backend.dto.inscription;

import jakarta.validation.constraints.Size;

public record DecisionRequest(

        @Size(max = 500, message = "500 caracteres maximum")
        String motif
) {
}