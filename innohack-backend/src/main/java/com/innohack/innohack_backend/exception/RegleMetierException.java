package com.innohack.innohack_backend.exception;

/** Regle du cahier des charges non respectee (equipe pleine, date depassee...). Renvoie 400. */
public class RegleMetierException extends RuntimeException {

    public RegleMetierException(String message) {
        super(message);
    }
}