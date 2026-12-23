package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.juge.InvitationJugeRequest;
import com.innohack.innohack_backend.dto.juge.InvitationJugeResponse;
import com.innohack.innohack_backend.service.InvitationJugeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/invitations-juges")
public class AdminInvitationJugeController {

    private final InvitationJugeService invitationJugeService;

    public AdminInvitationJugeController(InvitationJugeService invitationJugeService) {
        this.invitationJugeService = invitationJugeService;
    }

    @PostMapping
    public ResponseEntity<InvitationJugeResponse> inviter(@Valid @RequestBody InvitationJugeRequest requete) {
        return ResponseEntity.status(HttpStatus.CREATED).body(invitationJugeService.inviter(requete));
    }

    @GetMapping
    public List<InvitationJugeResponse> lister() {
        return invitationJugeService.lister();
    }
}