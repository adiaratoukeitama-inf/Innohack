package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.evaluation.EvaluationRequest;
import com.innohack.innohack_backend.dto.evaluation.EvaluationResponse;
import com.innohack.innohack_backend.dto.evaluation.JugeHackathonResponse;
import com.innohack.innohack_backend.dto.evaluation.ProjetAEvaluerResponse;
import com.innohack.innohack_backend.dto.ia.ResumeProjetResponse;
import com.innohack.innohack_backend.dto.juge.MessageJuryResponse;
import com.innohack.innohack_backend.service.AnalyseIaService;
import com.innohack.innohack_backend.service.EvaluationService;
import com.innohack.innohack_backend.service.MessageJuryService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/juge")
public class JugeController {

    private final EvaluationService evaluationService;
    private final MessageJuryService messageJuryService;
    private final AnalyseIaService analyseIaService;

    public JugeController(EvaluationService evaluationService,
                          MessageJuryService messageJuryService,
                          AnalyseIaService analyseIaService) {
        this.evaluationService = evaluationService;
        this.messageJuryService = messageJuryService;
        this.analyseIaService = analyseIaService;
    }

    @GetMapping("/hackathons")
    public List<JugeHackathonResponse> mesHackathons(@AuthenticationPrincipal UserDetails moi) {
        return evaluationService.mesHackathons(moi.getUsername());
    }

    @GetMapping("/hackathons/{id}/projets")
    public List<ProjetAEvaluerResponse> projets(@AuthenticationPrincipal UserDetails moi,
                                                @PathVariable Long id) {
        return evaluationService.projetsAEvaluer(moi.getUsername(), id);
    }

    /** Historique de la discussion du jury (les nouveaux messages arrivent par WebSocket). */
    @GetMapping("/hackathons/{id}/messages")
    public List<MessageJuryResponse> messages(@AuthenticationPrincipal UserDetails moi,
                                              @PathVariable Long id) {
        return messageJuryService.historique(moi.getUsername(), id);
    }

    @GetMapping("/soumissions/{id}/evaluation")
    public EvaluationResponse formulaire(@AuthenticationPrincipal UserDetails moi,
                                         @PathVariable Long id) {
        return evaluationService.formulaire(moi.getUsername(), id);
    }

    @PutMapping("/soumissions/{id}/evaluation")
    public EvaluationResponse noter(@AuthenticationPrincipal UserDetails moi,
                                    @PathVariable Long id,
                                    @Valid @RequestBody EvaluationRequest requete) {
        return evaluationService.noter(moi.getUsername(), id, requete);
    }

    /** Resume du projet par l'IA, pour aider le juge a lire (jamais de note). */
    @GetMapping("/soumissions/{id}/resume-ia")
    public ResumeProjetResponse resumeIa(@AuthenticationPrincipal UserDetails moi,
                                         @PathVariable Long id) {
        return analyseIaService.resumerPourJuge(moi.getUsername(), id);
    }
}