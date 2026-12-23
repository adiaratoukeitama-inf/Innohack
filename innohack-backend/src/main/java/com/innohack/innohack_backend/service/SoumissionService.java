package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.soumission.SoumissionRequest;
import com.innohack.innohack_backend.dto.soumission.SoumissionResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Soumission;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.SoumissionMapper;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.core.io.Resource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

@Service
public class SoumissionService {

    private final SoumissionRepository soumissionRepository;
    private final InscriptionRepository inscriptionRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final EquipeService equipeService;
    private final StockageFichierService stockageFichierService;
    private final SoumissionMapper soumissionMapper;

    public SoumissionService(SoumissionRepository soumissionRepository,
                             InscriptionRepository inscriptionRepository,
                             UtilisateurRepository utilisateurRepository,
                             EquipeService equipeService,
                             StockageFichierService stockageFichierService,
                             SoumissionMapper soumissionMapper) {
        this.soumissionRepository = soumissionRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.equipeService = equipeService;
        this.stockageFichierService = stockageFichierService;
        this.soumissionMapper = soumissionMapper;
    }

    /** Premier depot ou modification (regles 5, 6 et 7). */
    @Transactional
    public SoumissionResponse deposer(String email, Long inscriptionId,
                                      SoumissionRequest requete, MultipartFile rapport) {
        Inscription inscription = chargerInscriptionDuMembre(email, inscriptionId);

        if (inscription.getStatut() != StatutInscription.ACCEPTEE) {
            throw new RegleMetierException("Votre inscription doit etre acceptee par l'administrateur avant le depot");
        }
        verifierPeriodeDepot(inscription.getHackathon());

        // Si un projet existe deja on le modifie, sinon on en cree un
        Soumission soumission = soumissionRepository.findByInscriptionId(inscriptionId)
                .orElseGet(() -> {
                    Soumission nouvelle = new Soumission();
                    nouvelle.setInscription(inscription);
                    return nouvelle;
                });

        soumission.setTitre(requete.titre().trim());
        soumission.setDescription(requete.description().trim());
        soumission.setLienGithub(requete.lienGithub().trim());

        if (rapport != null && !rapport.isEmpty()) {
            String nomFichier = "rapport-" + inscriptionId + ".pdf";
            soumission.setCheminRapport(stockageFichierService.enregistrerPdf(rapport, nomFichier));
        }

        return soumissionMapper.versResponse(soumissionRepository.save(soumission));
    }

    @Transactional(readOnly = true)
    public SoumissionResponse consulter(String email, Long inscriptionId) {
        chargerInscriptionDuMembre(email, inscriptionId);
        Soumission soumission = soumissionRepository.findByInscriptionId(inscriptionId)
                .orElseThrow(() -> new RessourceIntrouvableException("Aucun projet depose pour le moment"));
        return soumissionMapper.versResponse(soumission);
    }

    /** Rapport visible par les membres de l'equipe, les juges du hackathon et l'admin. */
    @Transactional(readOnly = true)
    public Resource rapport(String email, Long soumissionId) {
        Soumission soumission = chargerSoumissionAutorisee(email, soumissionId);
        if (soumission.getCheminRapport() == null) {
            throw new RessourceIntrouvableException("Aucun rapport depose pour ce projet");
        }
        return stockageFichierService.charger(soumission.getCheminRapport());
    }

    /** Lien GitHub d'un projet, avec les memes droits que le rapport. */
    @Transactional(readOnly = true)
    public String lienGithub(String email, Long soumissionId) {
        return chargerSoumissionAutorisee(email, soumissionId).getLienGithub();
    }

    // ---------- Interne ----------

    /** Admin : toujours. Juge : s'il fait partie du jury. Etudiant : s'il est membre de l'equipe. */
    private Soumission chargerSoumissionAutorisee(String email, Long soumissionId) {
        Soumission soumission = soumissionRepository.findById(soumissionId)
                .orElseThrow(() -> new RessourceIntrouvableException("Projet introuvable"));
        Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));

        Inscription inscription = soumission.getInscription();
        boolean autorise = switch (utilisateur.getRole()) {
            case ADMIN -> true;
            case JUGE -> inscription.getHackathon().aPourJuge(utilisateur.getId());
            case ETUDIANT -> inscription.getEquipe().contientMembre(utilisateur.getId());
        };
        if (!autorise) {
            throw new AccessDeniedException("Vous n'avez pas acces a ce projet");
        }
        return soumission;
    }

    private Inscription chargerInscriptionDuMembre(String email, Long inscriptionId) {
        Utilisateur etudiant = equipeService.chargerEtudiantParEmail(email);
        Inscription inscription = inscriptionRepository.findById(inscriptionId)
                .orElseThrow(() -> new RessourceIntrouvableException("Inscription introuvable"));

        if (!inscription.getEquipe().contientMembre(etudiant.getId())) {
            throw new AccessDeniedException("Vous ne faites pas partie de cette equipe");
        }
        return inscription;
    }

    private void verifierPeriodeDepot(Hackathon hackathon) {
        LocalDate aujourdHui = LocalDate.now();
        if (aujourdHui.isBefore(hackathon.getDateDebut())) {
            throw new RegleMetierException("Le depot ouvrira le " + hackathon.getDateDebut());
        }
        if (aujourdHui.isAfter(hackathon.getDateLimiteDepot())) {
            throw new RegleMetierException("La date limite de depot est depassee");
        }
    }
}