package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.ia.ConseilsRequest;
import com.innohack.innohack_backend.dto.ia.ConseilsResponse;
import com.innohack.innohack_backend.dto.inscription.InscriptionRequest;
import com.innohack.innohack_backend.dto.inscription.InscriptionResponse;
import com.innohack.innohack_backend.dto.soumission.SoumissionRequest;
import com.innohack.innohack_backend.dto.soumission.SoumissionResponse;
import com.innohack.innohack_backend.service.AnalyseIaService;
import com.innohack.innohack_backend.service.InscriptionService;
import com.innohack.innohack_backend.service.SoumissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/etudiant/inscriptions")
public class EtudiantInscriptionController {

    private final InscriptionService inscriptionService;
    private final SoumissionService soumissionService;
    private final AnalyseIaService analyseIaService;

    public EtudiantInscriptionController(InscriptionService inscriptionService,
                                         SoumissionService soumissionService,
                                         AnalyseIaService analyseIaService) {
        this.inscriptionService = inscriptionService;
        this.soumissionService = soumissionService;
        this.analyseIaService = analyseIaService;
    }

    @PostMapping
    public ResponseEntity<InscriptionResponse> inscrire(@AuthenticationPrincipal UserDetails moi,
                                                        @Valid @RequestBody InscriptionRequest requete) {
        InscriptionResponse inscription = inscriptionService.inscrire(moi.getUsername(), requete);
        return ResponseEntity.status(HttpStatus.CREATED).body(inscription);
    }

    @GetMapping
    public List<InscriptionResponse> mesInscriptions(@AuthenticationPrincipal UserDetails moi) {
        return inscriptionService.mesInscriptions(moi.getUsername());
    }

    /** Formulaire avec fichier : multipart/form-data. */
    @PostMapping(value = "/{id}/soumission", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public SoumissionResponse deposer(@AuthenticationPrincipal UserDetails moi,
                                      @PathVariable Long id,
                                      @Valid @ModelAttribute SoumissionRequest requete,
                                      @RequestParam(value = "rapport", required = false) MultipartFile rapport) {
        return soumissionService.deposer(moi.getUsername(), id, requete, rapport);
    }

    @GetMapping("/{id}/soumission")
    public SoumissionResponse consulter(@AuthenticationPrincipal UserDetails moi, @PathVariable Long id) {
        return soumissionService.consulter(moi.getUsername(), id);
    }

    /** Conseils de l'IA sur le brouillon de description, avant le depot. */
    @PostMapping("/{id}/conseils-ia")
    public ConseilsResponse conseilsIa(@AuthenticationPrincipal UserDetails moi,
                                       @PathVariable Long id,
                                       @Valid @RequestBody ConseilsRequest brouillon) {
        return analyseIaService.conseillerEtudiant(moi.getUsername(), id, brouillon);
    }
}