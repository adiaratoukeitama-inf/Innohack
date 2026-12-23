package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.service.JugeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminJugeController {

    private final JugeService jugeService;

    public AdminJugeController(JugeService jugeService) {
        this.jugeService = jugeService;
    }

    /** Tous les comptes juges (crees par invitation). */
    @GetMapping("/juges")
    public List<UtilisateurResponse> lister() {
        return jugeService.lister();
    }

    @GetMapping("/hackathons/{hackathonId}/juges")
    public List<UtilisateurResponse> jugesDuHackathon(@PathVariable Long hackathonId) {
        return jugeService.jugesDuHackathon(hackathonId);
    }

    @PutMapping("/hackathons/{hackathonId}/juges/{jugeId}")
    public ResponseEntity<Void> affecter(@PathVariable Long hackathonId, @PathVariable Long jugeId) {
        jugeService.affecter(hackathonId, jugeId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/hackathons/{hackathonId}/juges/{jugeId}")
    public ResponseEntity<Void> retirer(@PathVariable Long hackathonId, @PathVariable Long jugeId) {
        jugeService.retirer(hackathonId, jugeId);
        return ResponseEntity.noContent().build();
    }
}