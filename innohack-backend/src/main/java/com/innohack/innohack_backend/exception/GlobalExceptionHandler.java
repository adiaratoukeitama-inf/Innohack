package com.innohack.innohack_backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RessourceIntrouvableException.class)
    public ResponseEntity<ErreurResponse> introuvable(RessourceIntrouvableException e) {
        return reponse(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(ConflitException.class)
    public ResponseEntity<ErreurResponse> conflit(ConflitException e) {
        return reponse(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(RegleMetierException.class)
    public ResponseEntity<ErreurResponse> regleMetier(RegleMetierException e) {
        return reponse(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    /** Un service externe (l'assistant IA par exemple) ne repond pas. */
    @ExceptionHandler(ServiceIndisponibleException.class)
    public ResponseEntity<ErreurResponse> serviceIndisponible(ServiceIndisponibleException e) {
        return reponse(HttpStatus.SERVICE_UNAVAILABLE, e.getMessage());
    }

    /** Champs invalides (@NotBlank, @Email...) : on renvoie l'erreur de chaque champ. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErreurResponse> validation(MethodArgumentNotValidException e) {
        Map<String, String> erreurs = new HashMap<>();
        for (FieldError erreur : e.getBindingResult().getFieldErrors()) {
            erreurs.put(erreur.getField(), erreur.getDefaultMessage());
        }
        ErreurResponse corps = new ErreurResponse(
                HttpStatus.BAD_REQUEST.value(), "Donnees invalides", erreurs, LocalDateTime.now());
        return ResponseEntity.badRequest().body(corps);
    }

    /** Connexion : email ou mot de passe incorrect. */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErreurResponse> identifiantsIncorrects(BadCredentialsException e) {
        return reponse(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect");
    }

    /** Connexion : compte desactive. */
    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<ErreurResponse> compteDesactive(DisabledException e) {
        return reponse(HttpStatus.FORBIDDEN, "Ce compte est desactive");
    }

    /** Connecte mais pas le droit (pas le chef, pas membre de l'equipe, pas dans le jury...). */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErreurResponse> accesRefuse(AccessDeniedException e) {
        return reponse(HttpStatus.FORBIDDEN, e.getMessage());
    }

    /** Rapport PDF de plus de 10 Mo. */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErreurResponse> fichierTropGros(MaxUploadSizeExceededException e) {
        return reponse(HttpStatus.BAD_REQUEST, "Le fichier depasse la taille maximale autorisee (10 Mo)");
    }

    private ResponseEntity<ErreurResponse> reponse(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(new ErreurResponse(status.value(), message));
    }
}