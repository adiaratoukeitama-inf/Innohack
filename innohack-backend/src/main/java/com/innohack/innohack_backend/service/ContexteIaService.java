package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.entity.Critere;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Prix;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.repository.EquipeRepository;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.stream.Collectors;

/** Construit le texte de contexte donne a l'IA a partir de la base (principe du RAG). */
@Service
public class ContexteIaService {

    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.FRENCH);

        private static final String REGLES = """
            REGLES DE LA PLATEFORME INNOHACK :
            - Une equipe compte de 2 a 5 membres. Celui qui la cree en est le chef.
            - Le chef invite des membres par email ou par un lien valable 48 heures (partageable sur WhatsApp).
            - Le chef inscrit l'equipe a un hackathon ouvert. L'administration valide ou refuse la demande.
            - Les inscriptions sont possibles jusqu'a la date de debut du hackathon.
            - Un etudiant ne peut pas etre dans deux equipes inscrites au meme hackathon.
            - Une equipe acceptee depose un lien GitHub et un rapport PDF (10 Mo maximum), modifiables jusqu'a la date limite de depot.
            - Chaque hackathon a un jury de 4 juges au maximum, invites par l'administration.
            - Chaque juge note chaque critere sur 20. La note finale est une moyenne ponderee par les coefficients des criteres.
            - Le classement et les prix sont publies a la fin du hackathon, sur la page Resultats.
            - Pour participer, il faut creer un compte etudiant (page Inscription). Les juges ne s'inscrivent pas : ils sont invites.

            OU TROUVER QUOI SUR LE SITE (utilise exactement ces chemins, n'en invente pas d'autres) :
            - Creer un compte : bouton "S'inscrire" en haut a droite.
            - Creer une equipe : menu "Mes equipes", puis bouton "Creer une equipe".
            - Inviter des membres : menu "Mes equipes", ouvrir l'equipe, partie "Inviter des membres" (par email ou par lien).
            - Inscrire son equipe : ouvrir le hackathon depuis la page "Hackathons", puis bouton "Inscrire mon equipe" (chef d'equipe seulement).
            - Deposer son projet : menu "Mon espace", puis bouton "Deposer le projet" (dans la carte "Prochaine etape"
              ou en cliquant sur le hackathon dans "Mes hackathons"). Sur cette page, un bouton propose aussi des conseils de l'IA.
            - Voir les gagnants : page "Resultats".
            - Modifier son nom ou son mot de passe : cliquer sur son prenom en haut a droite (page Profil).
            """;

    private final HackathonRepository hackathonRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final EquipeRepository equipeRepository;
    private final InscriptionRepository inscriptionRepository;
    private final SoumissionRepository soumissionRepository;

    public ContexteIaService(HackathonRepository hackathonRepository,
                             UtilisateurRepository utilisateurRepository,
                             EquipeRepository equipeRepository,
                             InscriptionRepository inscriptionRepository,
                             SoumissionRepository soumissionRepository) {
        this.hackathonRepository = hackathonRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.equipeRepository = equipeRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.soumissionRepository = soumissionRepository;
    }

    /** email : la personne connectee, ou null pour un visiteur. */
    @Transactional(readOnly = true)
    public String construire(String email) {
        LocalDate aujourdHui = LocalDate.now();
        StringBuilder texte = new StringBuilder();

        texte.append("Date du jour : ").append(aujourdHui.format(FORMAT)).append("\n\n");
        texte.append(REGLES).append("\n");

        texte.append("HACKATHONS :\n");
        for (Hackathon h : hackathonRepository.findAllByOrderByDateDebutDesc()) {
            StatutHackathon statut = h.calculerStatut(aujourdHui);
            // Les hackathons termines depuis plus de 6 mois n'interessent plus personne
            if (statut == StatutHackathon.TERMINE && h.getDateFin().isBefore(aujourdHui.minusMonths(6))) {
                continue;
            }
            decrire(texte, h, statut);
        }

        if (email != null) {
            utilisateurRepository.findByEmail(email)
                    .filter(u -> u.getRole() == Role.ETUDIANT)
                    .ifPresent(u -> decrireEtudiant(texte, u));
        }
        return texte.toString();
    }

    private void decrire(StringBuilder texte, Hackathon h, StatutHackathon statut) {
        texte.append("- ").append(h.getTitre())
                .append(" [").append(libelle(statut)).append("]");
        if (h.getTheme() != null) texte.append(", theme : ").append(h.getTheme());
        texte.append(". Inscriptions jusqu'au ").append(h.getDateDebut().format(FORMAT))
                .append(", depot jusqu'au ").append(h.getDateLimiteDepot().format(FORMAT))
                .append(", fin le ").append(h.getDateFin().format(FORMAT)).append(".");
        texte.append(" Equipes acceptees : ")
                .append(inscriptionRepository.countByHackathonIdAndStatut(h.getId(), StatutInscription.ACCEPTEE)).append(".");

        if (!h.getPrix().isEmpty()) {
            texte.append(" Cagnotte : ").append(h.cagnotte()).append(" MAD. Prix : ")
                    .append(h.getPrix().stream().map(this::decrirePrix).collect(Collectors.joining(" ; ")))
                    .append(".");
        }
        texte.append(" Criteres : ")
                .append(h.getCriteres().stream().map(this::decrireCritere).collect(Collectors.joining(", ")))
                .append(".");
        texte.append(" Lien : /hackathons/").append(h.getId()).append("\n");
    }

    private void decrireEtudiant(StringBuilder texte, Utilisateur etudiant) {
        texte.append("\nINFORMATIONS SUR LA PERSONNE CONNECTEE (").append(etudiant.getPrenom()).append(", etudiant) :\n");

        var equipes = equipeRepository.findByMembresId(etudiant.getId());
        if (equipes.isEmpty()) {
            texte.append("- N'a pas encore d'equipe.\n");
        }
        for (Equipe e : equipes) {
            texte.append("- Equipe ").append(e.getNom()).append(" : ").append(e.getMembres().size())
                    .append(" membres, ")
                    .append(e.getChef().getId().equals(etudiant.getId()) ? "il/elle en est le chef" : "simple membre")
                    .append(".\n");
        }
        for (Inscription i : inscriptionRepository.findByEquipeMembresIdOrderByDateInscriptionDesc(etudiant.getId())) {
            boolean depose = soumissionRepository.findByInscriptionId(i.getId()).isPresent();
            texte.append("- Inscription de l'equipe ").append(i.getEquipe().getNom())
                    .append(" a ").append(i.getHackathon().getTitre())
                    .append(" : demande ").append(i.getStatut().name().toLowerCase().replace('_', ' '))
                    .append(i.getStatut() == StatutInscription.ACCEPTEE ? (depose ? ", projet depose" : ", projet pas encore depose") : "")
                    .append(".\n");
        }
    }

    private String decrirePrix(Prix p) {
        String montant = p.getMontant() != null ? p.getMontant() + " MAD" : "recompense non financiere";
        return p.getRang() + ". " + p.getLibelle() + " (" + montant
                + (p.getDescription() != null ? ", " + p.getDescription() : "") + ")";
    }

    private String decrireCritere(Critere c) {
        return c.getLibelle() + " (coef " + c.getCoefficient() + ")";
    }

    private String libelle(StatutHackathon statut) {
        return switch (statut) {
            case OUVERT -> "inscriptions ouvertes";
            case EN_COURS -> "en cours";
            case TERMINE -> "termine";
        };
    }
}