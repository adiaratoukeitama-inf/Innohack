package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.inscription.InscriptionRequest;
import com.innohack.innohack_backend.dto.inscription.InscriptionResponse;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.exception.ConflitException;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.InscriptionMapper;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class InscriptionService {

    private final InscriptionRepository inscriptionRepository;
    private final HackathonRepository hackathonRepository;
    private final SoumissionRepository soumissionRepository;
    private final EquipeService equipeService;
    private final InscriptionMapper inscriptionMapper;

    public InscriptionService(InscriptionRepository inscriptionRepository,
                              HackathonRepository hackathonRepository,
                              SoumissionRepository soumissionRepository,
                              EquipeService equipeService,
                              InscriptionMapper inscriptionMapper) {
        this.inscriptionRepository = inscriptionRepository;
        this.hackathonRepository = hackathonRepository;
        this.soumissionRepository = soumissionRepository;
        this.equipeService = equipeService;
        this.inscriptionMapper = inscriptionMapper;
    }

    // ---------- Etudiant ----------

    /** Le chef envoie une demande d'inscription (regles 2, 3 et 4). */
    @Transactional
    public InscriptionResponse inscrire(String emailChef, InscriptionRequest requete) {
        Equipe equipe = equipeService.chargerEquipeDuChef(emailChef, requete.equipeId());
        Hackathon hackathon = hackathonRepository.findById(requete.hackathonId())
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));

        if (hackathon.calculerStatut(LocalDate.now()) != StatutHackathon.OUVERT) {
            throw new RegleMetierException("Les inscriptions a ce hackathon sont fermees");
        }
        if (equipe.getMembres().size() < Equipe.MIN_MEMBRES) {
            throw new RegleMetierException("Une equipe doit compter au moins "
                    + Equipe.MIN_MEMBRES + " membres pour s'inscrire");
        }
        if (inscriptionRepository.existsByEquipeIdAndHackathonId(equipe.getId(), hackathon.getId())) {
            throw new ConflitException("Votre equipe a deja fait une demande pour ce hackathon");
        }
        for (Utilisateur membre : equipe.getMembres()) {
            if (inscriptionRepository.existsByHackathonIdAndEquipeMembresIdAndStatutNot(
                    hackathon.getId(), membre.getId(), StatutInscription.REFUSEE)) {
                throw new RegleMetierException(membre.getPrenom() + " " + membre.getNom()
                        + " est deja inscrit(e) a ce hackathon dans une autre equipe");
            }
        }

        Inscription inscription = new Inscription();
        inscription.setEquipe(equipe);
        inscription.setHackathon(hackathon);

        return inscriptionMapper.versResponse(inscriptionRepository.save(inscription), null);
    }

    @Transactional(readOnly = true)
    public List<InscriptionResponse> mesInscriptions(String email) {
        Utilisateur etudiant = equipeService.chargerEtudiantParEmail(email);
        return inscriptionRepository.findByEquipeMembresIdOrderByDateInscriptionDesc(etudiant.getId())
                .stream()
                .map(this::versResponse)
                .toList();
    }

    // ---------- Admin ----------

    /** Equipes inscrites a un hackathon, avec l'etat de leur depot. */
    @Transactional(readOnly = true)
    public List<InscriptionResponse> inscriptionsDuHackathon(Long hackathonId) {
        if (!hackathonRepository.existsById(hackathonId)) {
            throw new RessourceIntrouvableException("Hackathon introuvable");
        }
        return inscriptionRepository.findByHackathonId(hackathonId).stream()
                .map(this::versResponse)
                .toList();
    }
        /** L'admin ajoute (ou retire, avec null) la photo de groupe d'une equipe acceptee. */
    @Transactional
    public void definirPhotoEquipe(Long id, String photoUrl) {
        Inscription inscription = charger(id);
        if (inscription.getStatut() != StatutInscription.ACCEPTEE) {
            throw new RegleMetierException("Seule une equipe acceptee peut avoir une photo");
        }
        inscription.setPhotoEquipeUrl(photoUrl == null || photoUrl.isBlank() ? null : photoUrl.trim());
    }

    /** Les demandes d'un statut donne (en attente par defaut). */
    @Transactional(readOnly = true)
    public List<InscriptionResponse> demandes(StatutInscription statut) {
        StatutInscription filtre = (statut == null) ? StatutInscription.EN_ATTENTE : statut;
        return inscriptionRepository.findByStatutOrderByDateInscriptionAsc(filtre).stream()
                .map(this::versResponse)
                .toList();
    }

    @Transactional
    public InscriptionResponse accepter(Long id) {
        Inscription inscription = charger(id);
        verifierDecisionPossible(inscription);

        inscription.setStatut(StatutInscription.ACCEPTEE);
        inscription.setMotifRefus(null);
        inscription.setDateDecision(LocalDateTime.now());
        return versResponse(inscription);
    }

    @Transactional
    public InscriptionResponse refuser(Long id, String motif) {
        Inscription inscription = charger(id);
        verifierDecisionPossible(inscription);

        inscription.setStatut(StatutInscription.REFUSEE);
        inscription.setMotifRefus(motif == null || motif.isBlank() ? null : motif.trim());
        inscription.setDateDecision(LocalDateTime.now());
        return versResponse(inscription);
    }

    // ---------- Interne ----------

    private void verifierDecisionPossible(Inscription inscription) {
        if (inscription.getStatut() != StatutInscription.EN_ATTENTE) {
            throw new RegleMetierException("Cette demande a deja ete traitee");
        }
        if (inscription.getHackathon().calculerStatut(LocalDate.now()) == StatutHackathon.TERMINE) {
            throw new RegleMetierException("Ce hackathon est termine");
        }
    }

    private Inscription charger(Long id) {
        return inscriptionRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Demande introuvable"));
    }

    private InscriptionResponse versResponse(Inscription inscription) {
        return inscriptionMapper.versResponse(inscription,
                soumissionRepository.findByInscriptionId(inscription.getId()).orElse(null));
    }
}