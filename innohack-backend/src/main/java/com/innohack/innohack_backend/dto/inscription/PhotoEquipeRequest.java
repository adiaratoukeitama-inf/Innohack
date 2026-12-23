package com.innohack.innohack_backend.dto.inscription;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** photoUrl a null : on retire la photo. */
public record PhotoEquipeRequest(

        @Size(max = 500)
        @Pattern(regexp = "^https?://.+", message = "L'adresse doit commencer par http:// ou https://")
        String photoUrl
) {
}