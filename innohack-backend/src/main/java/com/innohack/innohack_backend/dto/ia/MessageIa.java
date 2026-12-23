package com.innohack.innohack_backend.dto.ia;

/** role : "system", "user" ou "assistant". */
public record MessageIa(String role, String content) {

    public static MessageIa systeme(String texte) {
        return new MessageIa("system", texte);
    }

    public static MessageIa utilisateur(String texte) {
        return new MessageIa("user", texte);
    }

    public static MessageIa assistant(String texte) {
        return new MessageIa("assistant", texte);
    }
}