package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.ia.AssistantRequest;
import com.innohack.innohack_backend.dto.ia.AssistantResponse;
import com.innohack.innohack_backend.service.AssistantService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assistant")
public class AssistantController {

    private final AssistantService assistantService;

    public AssistantController(AssistantService assistantService) {
        this.assistantService = assistantService;
    }

    /** Ouvert a tous ; si la personne est connectee, la reponse est personnalisee. */
    @PostMapping
    public AssistantResponse poser(@AuthenticationPrincipal UserDetails moi,
                                   @Valid @RequestBody AssistantRequest requete) {
        return assistantService.repondre(moi == null ? null : moi.getUsername(), requete);
    }
}