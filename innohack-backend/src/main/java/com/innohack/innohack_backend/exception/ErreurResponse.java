package com.innohack.innohack_backend.exception;

import java.time.LocalDateTime;
import java.util.Map;

public record ErreurResponse(
        int status,
        String message,
        Map<String, String> erreurs,
        LocalDateTime date
) {
    public ErreurResponse(int status, String message) {
        this(status, message, Map.of(), LocalDateTime.now());
    }
}