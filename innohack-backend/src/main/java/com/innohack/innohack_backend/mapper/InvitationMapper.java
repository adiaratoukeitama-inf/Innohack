package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.invitation.InvitationInfoResponse;
import com.innohack.innohack_backend.dto.invitation.InvitationResponse;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Invitation;
import com.innohack.innohack_backend.entity.Utilisateur;
import org.springframework.stereotype.Component;

@Component
public class InvitationMapper {

    public InvitationResponse versResponse(Invitation invitation, String baseUrl) {
        return new InvitationResponse(
                baseUrl + invitation.getToken(),
                invitation.getToken(),
                invitation.getDateExpiration()
        );
    }

    public InvitationInfoResponse versInfo(Invitation invitation) {
        Equipe equipe = invitation.getEquipe();
        Utilisateur chef = equipe.getChef();

        return new InvitationInfoResponse(
                equipe.getId(),
                equipe.getNom(),
                chef.getPrenom() + " " + chef.getNom(),
                equipe.getMembres().size(),
                Equipe.MAX_MEMBRES,
                invitation.getDateExpiration(),
                invitation.estValide()
        );
    }
}