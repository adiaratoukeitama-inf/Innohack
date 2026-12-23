package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.equipe.AjoutMembreRequest;
import com.innohack.innohack_backend.dto.equipe.EquipeRequest;
import com.innohack.innohack_backend.dto.equipe.EquipeResponse;
import com.innohack.innohack_backend.dto.invitation.InvitationResponse;
import com.innohack.innohack_backend.service.EquipeService;
import com.innohack.innohack_backend.service.InvitationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/etudiant/equipes")
public class EtudiantEquipeController {

    private final EquipeService equipeService;
    private final InvitationService invitationService;

    public EtudiantEquipeController(EquipeService equipeService, InvitationService invitationService) {
        this.equipeService = equipeService;
        this.invitationService = invitationService;
    }

    @PostMapping
    public ResponseEntity<EquipeResponse> creer(@AuthenticationPrincipal UserDetails moi,
                                                @Valid @RequestBody EquipeRequest requete) {
        EquipeResponse creee = equipeService.creer(moi.getUsername(), requete);
        return ResponseEntity.status(HttpStatus.CREATED).body(creee);
    }

    @GetMapping
    public List<EquipeResponse> mesEquipes(@AuthenticationPrincipal UserDetails moi) {
        return equipeService.mesEquipes(moi.getUsername());
    }

    @GetMapping("/{id}")
    public EquipeResponse detail(@AuthenticationPrincipal UserDetails moi, @PathVariable Long id) {
        return equipeService.detail(moi.getUsername(), id);
    }

    @PostMapping("/{id}/membres")
    public EquipeResponse ajouterMembre(@AuthenticationPrincipal UserDetails moi,
                                        @PathVariable Long id,
                                        @Valid @RequestBody AjoutMembreRequest requete) {
        return equipeService.ajouterMembreParEmail(moi.getUsername(), id, requete);
    }

    @PostMapping("/{id}/invitations")
    public ResponseEntity<InvitationResponse> genererLien(@AuthenticationPrincipal UserDetails moi,
                                                          @PathVariable Long id) {
        InvitationResponse lien = invitationService.generer(moi.getUsername(), id);
        return ResponseEntity.status(HttpStatus.CREATED).body(lien);
    }

    @DeleteMapping("/{id}/invitations")
    public ResponseEntity<Void> desactiverLien(@AuthenticationPrincipal UserDetails moi,
                                               @PathVariable Long id) {
        invitationService.desactiver(moi.getUsername(), id);
        return ResponseEntity.noContent().build();
    }
}