package com.innohack.innohack_backend.exception;

/** Un service externe (l'IA par exemple) ne repond pas : erreur 503. */
public class ServiceIndisponibleException extends RuntimeException {

    public ServiceIndisponibleException(String message) {
        super(message);
    }
}