package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.juge.MessageJuryResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.MessageJury;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.MessageJuryMapper;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.MessageJuryRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MessageJuryService {

    private final MessageJuryRepository messageJuryRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final HackathonRepository hackathonRepository;
    private final MessageJuryMapper messageJuryMapper;

    public MessageJuryService(MessageJuryRepository messageJuryRepository,
                              UtilisateurRepository utilisateurRepository,
                              HackathonRepository hackathonRepository,
                              MessageJuryMapper messageJuryMapper) {
        this.messageJuryRepository = messageJuryRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.hackathonRepository = hackathonRepository;
        this.messageJuryMapper = messageJuryMapper;
    }

    /** Historique d'un salon, pour un juge du jury. */
    @Transactional(readOnly = true)
    public List<MessageJuryResponse> historique(String email, Long hackathonId) {
        verifierAcces(email, hackathonId);
        return messageJuryRepository.findByHackathonIdOrderByDateEnvoiAsc(hackathonId).stream()
                .map(messageJuryMapper::versResponse)
                .toList();
    }

    /** Enregistre un message ; le controller WebSocket le diffusera ensuite au salon. */
    @Transactional
    public MessageJuryResponse envoyer(String email, Long hackathonId, String contenu) {
        String texte = contenu == null ? "" : contenu.trim();
        if (texte.isEmpty()) {
            throw new RegleMetierException("Le message est vide");
        }
        if (texte.length() > MessageJury.LONGUEUR_MAX) {
            throw new RegleMetierException("Le message depasse " + MessageJury.LONGUEUR_MAX + " caracteres");
        }

        Utilisateur juge = chargerUtilisateur(email);
        Hackathon hackathon = chargerHackathon(hackathonId);
        verifierMembre(juge, hackathon);

        MessageJury message = new MessageJury();
        message.setContenu(texte);
        message.setHackathon(hackathon);
        message.setAuteur(juge);

        return messageJuryMapper.versResponse(messageJuryRepository.save(message));
    }

    /** Seuls les juges du jury de ce hackathon ont acces a son salon. */
    @Transactional(readOnly = true)
    public void verifierAcces(String email, Long hackathonId) {
        verifierMembre(chargerUtilisateur(email), chargerHackathon(hackathonId));
    }

    // ---------- Interne ----------

    private void verifierMembre(Utilisateur utilisateur, Hackathon hackathon) {
        if (utilisateur.getRole() != Role.JUGE || !hackathon.aPourJuge(utilisateur.getId())) {
            throw new AccessDeniedException("Vous ne faites pas partie de ce jury");
        }
    }

    private Utilisateur chargerUtilisateur(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));
    }

    private Hackathon chargerHackathon(Long id) {
        return hackathonRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));
    }
}