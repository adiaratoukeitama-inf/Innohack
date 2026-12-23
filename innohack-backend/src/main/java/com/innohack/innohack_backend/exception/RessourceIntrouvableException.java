package com.innohack.innohack_backend.exception;

/** Element demande inexistant (hackathon, equipe, invitation...). Renvoie 404. */
public class RessourceIntrouvableException extends RuntimeException {

    public RessourceIntrouvableException(String message) {
        super(message);
    }
}