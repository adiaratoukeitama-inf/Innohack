package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.equipe.EquipeResponse;
import com.innohack.innohack_backend.dto.invitation.InvitationInfoResponse;
import com.innohack.innohack_backend.service.InvitationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class InvitationController {

    private final InvitationService invitationService;

    public InvitationController(InvitationService invitationService) {
        this.invitationService = invitationService;
    }

    /** Public : la page "Rejoindre" s'affiche meme avant la connexion. */
    @GetMapping("/invitations/{token}")
    public InvitationInfoResponse info(@PathVariable String token) {
        return invitationService.info(token);
    }

    /** Il faut etre connecte en etudiant pour rejoindre. */
    @PostMapping("/etudiant/invitations/{token}/accepter")
    public EquipeResponse accepter(@AuthenticationPrincipal UserDetails moi, @PathVariable String token) {
        return invitationService.accepter(moi.getUsername(), token);
    }
}