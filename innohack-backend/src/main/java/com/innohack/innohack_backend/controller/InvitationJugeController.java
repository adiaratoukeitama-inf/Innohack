package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.dto.juge.AcceptationJugeRequest;
import com.innohack.innohack_backend.dto.juge.InvitationJugeInfoResponse;
import com.innohack.innohack_backend.service.InvitationJugeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/invitations-juges")
public class InvitationJugeController {

    private final InvitationJugeService invitationJugeService;

    public InvitationJugeController(InvitationJugeService invitationJugeService) {
        this.invitationJugeService = invitationJugeService;
    }

    /** Public : le juge n'a pas encore de compte. */
    @GetMapping("/{token}")
    public InvitationJugeInfoResponse info(@PathVariable String token) {
        return invitationJugeService.info(token);
    }

    /** Public : c'est cette action qui cree le compte. */
    @PostMapping("/{token}/accepter")
    public UtilisateurResponse accepter(@PathVariable String token,
                                        @Valid @RequestBody AcceptationJugeRequest requete) {
        return invitationJugeService.accepter(token, requete);
    }
}