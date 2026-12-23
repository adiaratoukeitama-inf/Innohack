package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.inscription.DecisionRequest;
import com.innohack.innohack_backend.dto.inscription.InscriptionResponse;
import com.innohack.innohack_backend.dto.inscription.PhotoEquipeRequest;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.service.InscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inscriptions")
public class AdminInscriptionController {

    private final InscriptionService inscriptionService;

    public AdminInscriptionController(InscriptionService inscriptionService) {
        this.inscriptionService = inscriptionService;
    }

    @GetMapping
    public List<InscriptionResponse> demandes(@RequestParam(required = false) StatutInscription statut) {
        return inscriptionService.demandes(statut);
    }

    @PatchMapping("/{id}/accepter")
    public InscriptionResponse accepter(@PathVariable Long id) {
        return inscriptionService.accepter(id);
    }

    @PatchMapping("/{id}/refuser")
    public InscriptionResponse refuser(@PathVariable Long id,
                                       @Valid @RequestBody(required = false) DecisionRequest requete) {
        return inscriptionService.refuser(id, requete == null ? null : requete.motif());
    }

    /** L'admin ajoute ou retire (photoUrl a null) la photo de groupe d'une equipe acceptee. */
    @PutMapping("/{id}/photo")
    public ResponseEntity<Void> photo(@PathVariable Long id,
                                      @Valid @RequestBody PhotoEquipeRequest requete) {
        inscriptionService.definirPhotoEquipe(id, requete.photoUrl());
        return ResponseEntity.noContent().build();
    }
}