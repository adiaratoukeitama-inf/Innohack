package com.innohack.innohack_backend.exception;

/** Doublon interdit (email deja utilise, equipe deja inscrite...). Renvoie 409. */
public class ConflitException extends RuntimeException {

    public ConflitException(String message) {
        super(message);
    }
}