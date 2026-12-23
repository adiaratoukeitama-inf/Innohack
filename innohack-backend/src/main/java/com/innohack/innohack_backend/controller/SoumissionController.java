package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.externe.GithubDepotResponse;
import com.innohack.innohack_backend.service.GithubService;
import com.innohack.innohack_backend.service.SoumissionService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/soumissions")
public class SoumissionController {

    private final SoumissionService soumissionService;
    private final GithubService githubService;

    public SoumissionController(SoumissionService soumissionService, GithubService githubService) {
        this.soumissionService = soumissionService;
        this.githubService = githubService;
    }

    /** Le rapport PDF, affiche directement dans le navigateur. */
    @GetMapping("/{id}/rapport")
    public ResponseEntity<Resource> rapport(@AuthenticationPrincipal UserDetails moi, @PathVariable Long id) {
        Resource fichier = soumissionService.rapport(moi.getUsername(), id);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"rapport-" + id + ".pdf\"")
                .body(fichier);
    }

    /** Informations du depot GitHub du projet, recuperees aupres de l'API GitHub. */
    @GetMapping("/{id}/github")
    public GithubDepotResponse github(@AuthenticationPrincipal UserDetails moi, @PathVariable Long id) {
        String lien = soumissionService.lienGithub(moi.getUsername(), id);
        return githubService.infosDepot(lien);
    }
}