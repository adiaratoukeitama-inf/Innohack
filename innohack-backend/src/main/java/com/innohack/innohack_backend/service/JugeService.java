package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.exception.ConflitException;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.UtilisateurMapper;
import com.innohack.innohack_backend.repository.EvaluationRepository;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class JugeService {

    private final UtilisateurRepository utilisateurRepository;
    private final HackathonRepository hackathonRepository;
    private final EvaluationRepository evaluationRepository;
    private final UtilisateurMapper utilisateurMapper;

    public JugeService(UtilisateurRepository utilisateurRepository,
                       HackathonRepository hackathonRepository,
                       EvaluationRepository evaluationRepository,
                       UtilisateurMapper utilisateurMapper) {
        this.utilisateurRepository = utilisateurRepository;
        this.hackathonRepository = hackathonRepository;
        this.evaluationRepository = evaluationRepository;
        this.utilisateurMapper = utilisateurMapper;
    }

    // ---------- Comptes juges ----------

    @Transactional(readOnly = true)
    public List<UtilisateurResponse> lister() {
        return utilisateurRepository.findByRole(Role.JUGE).stream()
                .map(utilisateurMapper::versResponse)
                .toList();
    }

    // ---------- Affectation aux hackathons ----------

    @Transactional(readOnly = true)
    public List<UtilisateurResponse> jugesDuHackathon(Long hackathonId) {
        return chargerHackathon(hackathonId).getJuges().stream()
                .map(utilisateurMapper::versResponse)
                .toList();
    }

    @Transactional
    public void affecter(Long hackathonId, Long jugeId) {
        Hackathon hackathon = chargerHackathon(hackathonId);
        Utilisateur juge = chargerJuge(jugeId);

        if (hackathon.calculerStatut(LocalDate.now()) == StatutHackathon.TERMINE) {
            throw new RegleMetierException("Ce hackathon est termine");
        }
        if (hackathon.aPourJuge(jugeId)) {
            throw new ConflitException("Ce juge est deja affecte a ce hackathon");
        }
        if (hackathon.juryComplet()) {
            throw new RegleMetierException("Le jury de ce hackathon est deja complet ("
                    + Hackathon.MAX_JUGES + " juges maximum)");
        }
        hackathon.getJuges().add(juge);
    }

    @Transactional
    public void retirer(Long hackathonId, Long jugeId) {
        Hackathon hackathon = chargerHackathon(hackathonId);

        if (!hackathon.aPourJuge(jugeId)) {
            throw new RessourceIntrouvableException("Ce juge n'est pas affecte a ce hackathon");
        }
        if (evaluationRepository.compterProjetsNotes(jugeId, hackathonId) > 0) {
            throw new RegleMetierException("Ce juge a deja note des projets, il ne peut plus etre retire");
        }
        hackathon.getJuges().removeIf(j -> j.getId().equals(jugeId));
    }

    // ---------- Methodes internes ----------

    private Utilisateur chargerJuge(Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));
        if (utilisateur.getRole() != Role.JUGE) {
            throw new RegleMetierException("Cet utilisateur n'est pas un juge");
        }
        return utilisateur;
    }

    private Hackathon chargerHackathon(Long id) {
        return hackathonRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));
    }
}