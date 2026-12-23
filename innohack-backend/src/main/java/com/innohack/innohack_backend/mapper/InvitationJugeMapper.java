package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.juge.InvitationJugeInfoResponse;
import com.innohack.innohack_backend.dto.juge.InvitationJugeResponse;
import com.innohack.innohack_backend.entity.InvitationJuge;
import org.springframework.stereotype.Component;

@Component
public class InvitationJugeMapper {

    public InvitationJugeResponse versResponse(InvitationJuge invitation, String lien,
                                               String hackathonTitre, Boolean emailEnvoye) {
        return new InvitationJugeResponse(
                invitation.getId(),
                invitation.getPrenom(),
                invitation.getNom(),
                invitation.getEmail(),
                hackathonTitre,
                lien,
                invitation.getDateExpiration(),
                statut(invitation),
                emailEnvoye
        );
    }

    public InvitationJugeInfoResponse versInfo(InvitationJuge invitation, String hackathonTitre) {
        return new InvitationJugeInfoResponse(
                invitation.getPrenom(),
                invitation.getNom(),
                invitation.getEmail(),
                hackathonTitre,
                invitation.estValide()
        );
    }

    private String statut(InvitationJuge invitation) {
        if (invitation.isUtilisee()) return "ACCEPTEE";
        if (!invitation.estValide()) return "EXPIREE";
        return "EN_ATTENTE";
    }
}