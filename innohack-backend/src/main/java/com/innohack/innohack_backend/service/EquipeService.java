package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.equipe.AjoutMembreRequest;
import com.innohack.innohack_backend.dto.equipe.EquipeRequest;
import com.innohack.innohack_backend.dto.equipe.EquipeResponse;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.exception.ConflitException;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.EquipeMapper;
import com.innohack.innohack_backend.repository.EquipeRepository;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EquipeService {

    private final EquipeRepository equipeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final InscriptionRepository inscriptionRepository;
    private final EquipeMapper equipeMapper;

    public EquipeService(EquipeRepository equipeRepository,
                         UtilisateurRepository utilisateurRepository,
                         InscriptionRepository inscriptionRepository,
                         EquipeMapper equipeMapper) {
        this.equipeRepository = equipeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.equipeMapper = equipeMapper;
    }

    // ---------- Actions de l'etudiant ----------

    @Transactional
    public EquipeResponse creer(String emailChef, EquipeRequest requete) {
        Utilisateur chef = chargerEtudiantParEmail(emailChef);

        Equipe equipe = new Equipe();
        equipe.setNom(requete.nom().trim());
        equipe.setChef(chef);
        equipe.getMembres().add(chef); // le chef fait partie des membres

        if (requete.emailsMembres() != null) {
            for (String email : requete.emailsMembres()) {
                ajouterMembre(equipe, chargerEtudiantParEmail(email));
            }
        }

        return equipeMapper.versResponse(equipeRepository.save(equipe));
    }

    @Transactional(readOnly = true)
    public List<EquipeResponse> mesEquipes(String email) {
        Utilisateur etudiant = chargerEtudiantParEmail(email);
        return equipeRepository.findByMembresId(etudiant.getId()).stream()
                .map(equipeMapper::versResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public EquipeResponse detail(String email, Long equipeId) {
        Utilisateur etudiant = chargerEtudiantParEmail(email);
        Equipe equipe = charger(equipeId);

        if (!equipe.contientMembre(etudiant.getId())) {
            throw new AccessDeniedException("Vous ne faites pas partie de cette equipe");
        }
        return equipeMapper.versResponse(equipe);
    }

    @Transactional
    public EquipeResponse ajouterMembreParEmail(String emailChef, Long equipeId, AjoutMembreRequest requete) {
        Equipe equipe = chargerEquipeDuChef(emailChef, equipeId);
        ajouterMembre(equipe, chargerEtudiantParEmail(requete.email()));
        return equipeMapper.versResponse(equipe);
    }

    // ---------- Methodes partagees (aussi utilisees par InvitationService et InscriptionService) ----------

    /** Regles communes a l'ajout par email et par lien (regles 3, 14 et 15). */
    public void ajouterMembre(Equipe equipe, Utilisateur etudiant) {
        if (equipe.contientMembre(etudiant.getId())) {
            throw new ConflitException(etudiant.getEmail() + " fait deja partie de l'equipe");
        }
        if (equipe.estComplete()) {
            throw new RegleMetierException("L'equipe est complete (" + Equipe.MAX_MEMBRES + " membres maximum)");
        }

        // Regle 15 : seulement si l'equipe existe deja et a des demandes en cours ou acceptees
        if (equipe.getId() != null) {
            for (Inscription inscription : inscriptionRepository.findByEquipeId(equipe.getId())) {
                if (inscription.getStatut() == StatutInscription.REFUSEE) {
                    continue; // une demande refusee ne compte plus
                }
                Long hackathonId = inscription.getHackathon().getId();
                if (inscriptionRepository.existsByHackathonIdAndEquipeMembresIdAndStatutNot(
                        hackathonId, etudiant.getId(), StatutInscription.REFUSEE)) {
                    throw new RegleMetierException(etudiant.getEmail()
                            + " est deja dans une autre equipe inscrite a " + inscription.getHackathon().getTitre());
                }
            }
        }

        equipe.getMembres().add(etudiant);
    }

    /** Charge l'equipe et verifie que la personne connectee en est le chef. */
    public Equipe chargerEquipeDuChef(String emailChef, Long equipeId) {
        Utilisateur chef = chargerEtudiantParEmail(emailChef);
        Equipe equipe = charger(equipeId);

        if (!equipe.getChef().getId().equals(chef.getId())) {
            throw new AccessDeniedException("Seul le chef de l'equipe peut faire cette action");
        }
        return equipe;
    }

    public Utilisateur chargerEtudiantParEmail(String email) {
        String emailNormalise = email.trim().toLowerCase();
        Utilisateur utilisateur = utilisateurRepository.findByEmail(emailNormalise)
                .orElseThrow(() -> new RessourceIntrouvableException("Aucun compte avec l'email " + emailNormalise));

        if (utilisateur.getRole() != Role.ETUDIANT) {
            throw new RegleMetierException(emailNormalise + " n'est pas un compte etudiant");
        }
        return utilisateur;
    }

    // ---------- Interne ----------

    private Equipe charger(Long id) {
        return equipeRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Equipe introuvable"));
    }
}