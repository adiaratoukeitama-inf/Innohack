package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.auth.AuthResponse;
import com.innohack.innohack_backend.dto.auth.LoginRequest;
import com.innohack.innohack_backend.dto.auth.RegisterRequest;
import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<UtilisateurResponse> inscrire(@Valid @RequestBody RegisterRequest requete) {
        UtilisateurResponse cree = authService.inscrire(requete);
        return ResponseEntity.status(HttpStatus.CREATED).body(cree);
    }

    @PostMapping("/login")
    public AuthResponse connecter(@Valid @RequestBody LoginRequest requete) {
        return authService.connecter(requete);
    }
}