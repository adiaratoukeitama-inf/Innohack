package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.equipe.EquipeResponse;
import com.innohack.innohack_backend.dto.invitation.InvitationInfoResponse;
import com.innohack.innohack_backend.dto.invitation.InvitationResponse;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Invitation;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.EquipeMapper;
import com.innohack.innohack_backend.mapper.InvitationMapper;
import com.innohack.innohack_backend.repository.InvitationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class InvitationService {

    private final InvitationRepository invitationRepository;
    private final EquipeService equipeService;
    private final EquipeMapper equipeMapper;
    private final InvitationMapper invitationMapper;
    private final long dureeHeures;
    private final String baseUrl;

    public InvitationService(InvitationRepository invitationRepository,
                             EquipeService equipeService,
                             EquipeMapper equipeMapper,
                             InvitationMapper invitationMapper,
                             @Value("${app.invitation.duree-heures}") long dureeHeures,
                             @Value("${app.invitation.base-url}") String baseUrl) {
        this.invitationRepository = invitationRepository;
        this.equipeService = equipeService;
        this.equipeMapper = equipeMapper;
        this.invitationMapper = invitationMapper;
        this.dureeHeures = dureeHeures;
        this.baseUrl = baseUrl;
    }

    /** Le chef genere un nouveau lien ; l'ancien est desactive (regle 13). */
    @Transactional
    public InvitationResponse generer(String emailChef, Long equipeId) {
        Equipe equipe = equipeService.chargerEquipeDuChef(emailChef, equipeId);

        if (equipe.estComplete()) {
            throw new RegleMetierException("L'equipe est deja complete, inutile d'inviter");
        }
        desactiverLiensActifs(equipeId);

        Invitation invitation = new Invitation();
        invitation.setToken(UUID.randomUUID().toString());
        invitation.setDateExpiration(LocalDateTime.now().plusHours(dureeHeures));
        invitation.setActive(true);
        invitation.setEquipe(equipe);
        equipe.getInvitations().add(invitation);

        invitationRepository.save(invitation);
        return invitationMapper.versResponse(invitation, baseUrl);
    }

    @Transactional
    public void desactiver(String emailChef, Long equipeId) {
        equipeService.chargerEquipeDuChef(emailChef, equipeId);
        desactiverLiensActifs(equipeId);
    }

    /** Infos affichees sur la page "Rejoindre", accessible sans etre connecte. */
    @Transactional(readOnly = true)
    public InvitationInfoResponse info(String token) {
        return invitationMapper.versInfo(charger(token));
    }

    /** L'etudiant connecte rejoint l'equipe grace au lien (regle 14). */
    @Transactional
    public EquipeResponse accepter(String emailEtudiant, String token) {
        Invitation invitation = charger(token);

        if (!invitation.estValide()) {
            throw new RegleMetierException("Ce lien d'invitation a expire ou a ete desactive");
        }

        Utilisateur etudiant = equipeService.chargerEtudiantParEmail(emailEtudiant);
        Equipe equipe = invitation.getEquipe();
        equipeService.ajouterMembre(equipe, etudiant); // memes regles que l'ajout par email

        return equipeMapper.versResponse(equipe);
    }

    private void desactiverLiensActifs(Long equipeId) {
        invitationRepository.findByEquipeIdAndActiveTrue(equipeId)
                .forEach(invitation -> invitation.setActive(false));
    }

    private Invitation charger(String token) {
        return invitationRepository.findByToken(token)
                .orElseThrow(() -> new RessourceIntrouvableException("Lien d'invitation invalide"));
    }
}