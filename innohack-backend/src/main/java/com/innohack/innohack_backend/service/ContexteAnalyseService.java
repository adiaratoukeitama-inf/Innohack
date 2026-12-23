package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.entity.Critere;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Soumission;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

/** Verifie les droits et prepare les textes envoyes a l'IA pour le juge et pour l'etudiant. */
@Service
public class ContexteAnalyseService {

    /** Ce dont l'IA a besoin pour resumer un projet, et la cle qui sert au cache. */
    public record ProjetPourIa(String cleCache, String texte) {
    }

    private final SoumissionRepository soumissionRepository;
    private final InscriptionRepository inscriptionRepository;
    private final UtilisateurRepository utilisateurRepository;

    public ContexteAnalyseService(SoumissionRepository soumissionRepository,
                                  InscriptionRepository inscriptionRepository,
                                  UtilisateurRepository utilisateurRepository) {
        this.soumissionRepository = soumissionRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    /** Pour le juge : seulement un projet d'un hackathon dont il est membre du jury. */
    @Transactional(readOnly = true)
    public ProjetPourIa projetPourJuge(String emailJuge, Long soumissionId) {
        Utilisateur juge = utilisateur(emailJuge);
        Soumission soumission = soumissionRepository.findById(soumissionId)
                .orElseThrow(() -> new RessourceIntrouvableException("Projet introuvable"));
        Hackathon hackathon = soumission.getInscription().getHackathon();

        if (!hackathon.aPourJuge(juge.getId())) {
            throw new AccessDeniedException("Vous ne faites pas partie du jury de ce hackathon");
        }

        String texte = """
                HACKATHON : %s
                DEFI : %s
                CRITERES D'EVALUATION : %s

                PROJET : %s
                EQUIPE : %s
                DEPOT GITHUB : %s
                DESCRIPTION DU PROJET :
                %s
                """.formatted(
                hackathon.getTitre(),
                hackathon.getDescription(),
                criteres(hackathon),
                soumission.getTitre(),
                soumission.getInscription().getEquipe().getNom(),
                soumission.getLienGithub(),
                soumission.getDescription());

        // Le resume ne change que si l'equipe modifie son depot
        String version = soumission.getDateModification() != null
                ? soumission.getDateModification().toString()
                : String.valueOf(soumission.getDateDepot());
        return new ProjetPourIa(soumissionId + "-" + version, texte);
    }

    /** Pour l'etudiant : seulement une inscription acceptee de son equipe. */
    @Transactional(readOnly = true)
    public String defiPourEtudiant(String emailEtudiant, Long inscriptionId) {
        Utilisateur etudiant = utilisateur(emailEtudiant);
        Inscription inscription = inscriptionRepository.findById(inscriptionId)
                .orElseThrow(() -> new RessourceIntrouvableException("Inscription introuvable"));

        boolean membre = inscription.getEquipe().getMembres().stream()
                .anyMatch(m -> m.getId().equals(etudiant.getId()));
        if (!membre) {
            throw new AccessDeniedException("Cette inscription n'est pas celle de votre equipe");
        }
        if (inscription.getStatut() != StatutInscription.ACCEPTEE) {
            throw new RegleMetierException("Les conseils sont disponibles une fois l'inscription acceptee");
        }

        Hackathon hackathon = inscription.getHackathon();
        return """
                HACKATHON : %s
                DEFI : %s
                CRITERES D'EVALUATION DU JURY : %s
                """.formatted(hackathon.getTitre(), hackathon.getDescription(), criteres(hackathon));
    }

    private String criteres(Hackathon hackathon) {
        return hackathon.getCriteres().stream()
                .map((Critere c) -> c.getLibelle() + " (coefficient " + c.getCoefficient() + ")")
                .collect(Collectors.joining(", "));
    }

    private Utilisateur utilisateur(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));
    }
}