package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.classement.LigneClassementResponse;
import com.innohack.innohack_backend.dto.classement.ResultatHackathonResponse;
import com.innohack.innohack_backend.dto.hackathon.HackathonResponse;
import com.innohack.innohack_backend.dto.hackathon.StatistiquesResponse;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.service.ClassementService;
import com.innohack.innohack_backend.service.HackathonService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/hackathons")
public class HackathonController {

    private final HackathonService hackathonService;
    private final ClassementService classementService;

    public HackathonController(HackathonService hackathonService,
                               ClassementService classementService) {
        this.hackathonService = hackathonService;
        this.classementService = classementService;
    }

    @GetMapping
    public List<HackathonResponse> lister(@RequestParam(required = false) StatutHackathon statut) {
        return hackathonService.lister(statut);
    }

    /** Chiffres cles de la page d'accueil (public). */
    @GetMapping("/statistiques")
    public StatistiquesResponse statistiques() {
        return hackathonService.statistiques();
    }

    /** Page Resultats : podiums des hackathons termines (public). */
    @GetMapping("/resultats")
    public List<ResultatHackathonResponse> resultats() {
        return classementService.resultats();
    }

    @GetMapping("/{id}")
    public HackathonResponse trouver(@PathVariable Long id) {
        return hackathonService.trouver(id);
    }

    /** Public : visible une fois le hackathon termine. */
    @GetMapping("/{id}/classement")
    public List<LigneClassementResponse> classement(@PathVariable Long id) {
        return classementService.classementPublic(id);
    }
}