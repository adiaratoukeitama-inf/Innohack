package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.auth.MotDePasseRequest;
import com.innohack.innohack_backend.dto.auth.ProfilRequest;
import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.service.UtilisateurService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/utilisateurs")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    public UtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    /** Le profil de la personne connectee (utilise au rechargement de la page). */
    @GetMapping("/moi")
    public UtilisateurResponse moi(@AuthenticationPrincipal UserDetails moi) {
        return utilisateurService.profil(moi.getUsername());
    }

    @PutMapping("/moi")
    public UtilisateurResponse modifier(@AuthenticationPrincipal UserDetails moi,
                                       @Valid @RequestBody ProfilRequest requete) {
        return utilisateurService.modifierProfil(moi.getUsername(), requete);
    }

    @PutMapping("/moi/mot-de-passe")
    public ResponseEntity<Void> changerMotDePasse(@AuthenticationPrincipal UserDetails moi,
                                                  @Valid @RequestBody MotDePasseRequest requete) {
        utilisateurService.changerMotDePasse(moi.getUsername(), requete);
        return ResponseEntity.noContent().build();
    }
}