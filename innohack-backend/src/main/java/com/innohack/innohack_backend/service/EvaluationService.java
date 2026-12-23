package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.evaluation.EvaluationRequest;
import com.innohack.innohack_backend.dto.evaluation.EvaluationResponse;
import com.innohack.innohack_backend.dto.evaluation.JugeHackathonResponse;
import com.innohack.innohack_backend.dto.evaluation.NoteCritereResponse;
import com.innohack.innohack_backend.dto.evaluation.NoteRequest;
import com.innohack.innohack_backend.dto.evaluation.ProjetAEvaluerResponse;
import com.innohack.innohack_backend.entity.Critere;
import com.innohack.innohack_backend.entity.Evaluation;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Soumission;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.SoumissionMapper;
import com.innohack.innohack_backend.repository.EvaluationRepository;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class EvaluationService {

    private final UtilisateurRepository utilisateurRepository;
    private final HackathonRepository hackathonRepository;
    private final SoumissionRepository soumissionRepository;
    private final EvaluationRepository evaluationRepository;
    private final SoumissionMapper soumissionMapper;

    public EvaluationService(UtilisateurRepository utilisateurRepository,
                             HackathonRepository hackathonRepository,
                             SoumissionRepository soumissionRepository,
                             EvaluationRepository evaluationRepository,
                             SoumissionMapper soumissionMapper) {
        this.utilisateurRepository = utilisateurRepository;
        this.hackathonRepository = hackathonRepository;
        this.soumissionRepository = soumissionRepository;
        this.evaluationRepository = evaluationRepository;
        this.soumissionMapper = soumissionMapper;
    }

    // ---------- Tableau de bord du juge ----------

    @Transactional(readOnly = true)
    public List<JugeHackathonResponse> mesHackathons(String email) {
        Utilisateur juge = chargerJuge(email);
        LocalDate aujourdHui = LocalDate.now();

        return hackathonRepository.findByJugesId(juge.getId()).stream()
                .map(h -> new JugeHackathonResponse(
                        h.getId(),
                        h.getTitre(),
                        h.calculerStatut(aujourdHui),
                        h.getDateFin(),
                        soumissionRepository.countByInscriptionHackathonId(h.getId()),
                        evaluationRepository.compterProjetsNotes(juge.getId(), h.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProjetAEvaluerResponse> projetsAEvaluer(String email, Long hackathonId) {
        Utilisateur juge = chargerJuge(email);
        Hackathon hackathon = hackathonRepository.findById(hackathonId)
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));
        verifierJuge(hackathon, juge);

        int nombreCriteres = hackathon.getCriteres().size();

        return soumissionRepository.findByInscriptionHackathonId(hackathonId).stream()
                .map(s -> new ProjetAEvaluerResponse(
                        s.getId(),
                        s.getTitre(),
                        s.getInscription().getEquipe().getNom(),
                        s.getDateDepot(),
                        // note = le juge a donne une note pour chaque critere
                        evaluationRepository.findByJugeIdAndSoumissionId(juge.getId(), s.getId()).size()
                                == nombreCriteres))
                .toList();
    }

    // ---------- Formulaire de notation ----------

    @Transactional(readOnly = true)
    public EvaluationResponse formulaire(String email, Long soumissionId) {
        Utilisateur juge = chargerJuge(email);
        Soumission soumission = chargerSoumission(soumissionId);
        Hackathon hackathon = soumission.getInscription().getHackathon();
        verifierJuge(hackathon, juge);

        return construireReponse(juge, soumission, hackathon);
    }

    /** Enregistre ou remplace les notes du juge (regle 9). */
    @Transactional
    public EvaluationResponse noter(String email, Long soumissionId, EvaluationRequest requete) {
        Utilisateur juge = chargerJuge(email);
        Soumission soumission = chargerSoumission(soumissionId);
        Hackathon hackathon = soumission.getInscription().getHackathon();
        verifierJuge(hackathon, juge);
        verifierPeriodeNotation(hackathon);

        // Les criteres du hackathon, ranges par id
        Map<Long, Critere> criteres = hackathon.getCriteres().stream()
                .collect(Collectors.toMap(Critere::getId, Function.identity()));

        // Chaque critere du hackathon doit etre note une fois, et une seule
        Set<Long> criteresRecus = new HashSet<>();
        for (NoteRequest note : requete.notes()) {
            if (!criteres.containsKey(note.critereId())) {
                throw new RegleMetierException("Le critere " + note.critereId() + " n'appartient pas a ce hackathon");
            }
            if (!criteresRecus.add(note.critereId())) {
                throw new RegleMetierException("Un critere ne peut etre note qu'une seule fois");
            }
        }
        if (criteresRecus.size() != criteres.size()) {
            throw new RegleMetierException("Tous les criteres doivent etre notes");
        }

        // On met a jour la note existante, ou on en cree une nouvelle
        for (NoteRequest note : requete.notes()) {
            Evaluation evaluation = evaluationRepository
                    .findByJugeIdAndSoumissionIdAndCritereId(juge.getId(), soumissionId, note.critereId())
                    .orElseGet(() -> {
                        Evaluation nouvelle = new Evaluation();
                        nouvelle.setJuge(juge);
                        nouvelle.setSoumission(soumission);
                        nouvelle.setCritere(criteres.get(note.critereId()));
                        return nouvelle;
                    });

            evaluation.setNote(note.note());
            evaluation.setCommentaire(note.commentaire() == null ? null : note.commentaire().trim());
            evaluationRepository.save(evaluation);
        }

        return construireReponse(juge, soumission, hackathon);
    }

    // ---------- Interne ----------

    /** Les criteres du hackathon, avec les notes deja donnees par ce juge. */
    private EvaluationResponse construireReponse(Utilisateur juge, Soumission soumission, Hackathon hackathon) {
        Map<Long, Evaluation> notesDuJuge = evaluationRepository
                .findByJugeIdAndSoumissionId(juge.getId(), soumission.getId()).stream()
                .collect(Collectors.toMap(e -> e.getCritere().getId(), Function.identity()));

        List<NoteCritereResponse> notes = hackathon.getCriteres().stream()
                .map(critere -> {
                    Evaluation evaluation = notesDuJuge.get(critere.getId());
                    return new NoteCritereResponse(
                            critere.getId(),
                            critere.getLibelle(),
                            critere.getCoefficient(),
                            evaluation != null ? evaluation.getNote() : null,
                            evaluation != null ? evaluation.getCommentaire() : null);
                })
                .toList();

        boolean complete = notes.stream().allMatch(n -> n.note() != null);
        return new EvaluationResponse(soumissionMapper.versResponse(soumission), notes, complete);
    }

    private Utilisateur chargerJuge(String email) {
        Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));
        if (utilisateur.getRole() != Role.JUGE) {
            throw new AccessDeniedException("Reserve aux juges");
        }
        return utilisateur;
    }

    private Soumission chargerSoumission(Long id) {
        return soumissionRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Projet introuvable"));
    }

    /** Regle 8 : le juge doit etre affecte au hackathon. */
    private void verifierJuge(Hackathon hackathon, Utilisateur juge) {
        if (!hackathon.aPourJuge(juge.getId())) {
            throw new AccessDeniedException("Vous n'etes pas juge de ce hackathon");
        }
    }

    private void verifierPeriodeNotation(Hackathon hackathon) {
        StatutHackathon statut = hackathon.calculerStatut(LocalDate.now());
        if (statut == StatutHackathon.OUVERT) {
            throw new RegleMetierException("L'evaluation n'a pas encore commence");
        }
        if (statut == StatutHackathon.TERMINE) {
            throw new RegleMetierException("Le hackathon est termine, les notes ne peuvent plus etre modifiees");
        }
    }
}