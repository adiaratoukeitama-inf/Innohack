package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.hackathon.HackathonRequest;
import com.innohack.innohack_backend.dto.hackathon.HackathonResponse;
import com.innohack.innohack_backend.dto.inscription.InscriptionResponse;
import com.innohack.innohack_backend.service.HackathonService;
import com.innohack.innohack_backend.service.InscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/hackathons")
public class AdminHackathonController {

    private final HackathonService hackathonService;
    private final InscriptionService inscriptionService;

    public AdminHackathonController(HackathonService hackathonService,
                                    InscriptionService inscriptionService) {
        this.hackathonService = hackathonService;
        this.inscriptionService = inscriptionService;
    }

    @PostMapping
    public ResponseEntity<HackathonResponse> creer(@Valid @RequestBody HackathonRequest requete) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hackathonService.creer(requete));
    }

    @PutMapping("/{id}")
    public HackathonResponse modifier(@PathVariable Long id, @Valid @RequestBody HackathonRequest requete) {
        return hackathonService.modifier(id, requete);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        hackathonService.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    /** Equipes inscrites a un hackathon, avec l'etat de leur depot. */
    @GetMapping("/{id}/inscriptions")
    public List<InscriptionResponse> inscriptions(@PathVariable Long id) {
        return inscriptionService.inscriptionsDuHackathon(id);
    }
}