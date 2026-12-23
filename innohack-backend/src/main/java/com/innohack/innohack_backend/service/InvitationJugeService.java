package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.dto.juge.AcceptationJugeRequest;
import com.innohack.innohack_backend.dto.juge.InvitationJugeInfoResponse;
import com.innohack.innohack_backend.dto.juge.InvitationJugeRequest;
import com.innohack.innohack_backend.dto.juge.InvitationJugeResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.InvitationJuge;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.exception.ConflitException;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.InvitationJugeMapper;
import com.innohack.innohack_backend.mapper.UtilisateurMapper;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.InvitationJugeRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class InvitationJugeService {

    private static final DateTimeFormatter FORMAT_DATE =
            DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.FRENCH);

    private final InvitationJugeRepository invitationJugeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final HackathonRepository hackathonRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final InvitationJugeMapper invitationJugeMapper;
    private final UtilisateurMapper utilisateurMapper;
    private final long dureeJours;
    private final String baseUrl;

    public InvitationJugeService(InvitationJugeRepository invitationJugeRepository,
                                 UtilisateurRepository utilisateurRepository,
                                 HackathonRepository hackathonRepository,
                                 PasswordEncoder passwordEncoder,
                                 EmailService emailService,
                                 InvitationJugeMapper invitationJugeMapper,
                                 UtilisateurMapper utilisateurMapper,
                                 @Value("${app.invitation-juge.duree-jours}") long dureeJours,
                                 @Value("${app.invitation-juge.base-url}") String baseUrl) {
        this.invitationJugeRepository = invitationJugeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.hackathonRepository = hackathonRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.invitationJugeMapper = invitationJugeMapper;
        this.utilisateurMapper = utilisateurMapper;
        this.dureeJours = dureeJours;
        this.baseUrl = baseUrl;
    }

    // ---------- Admin ----------

    @Transactional
    public InvitationJugeResponse inviter(InvitationJugeRequest requete) {
        String email = requete.email().trim().toLowerCase();

        // L'email ne doit pas deja avoir un compte
        utilisateurRepository.findByEmail(email).ifPresent(utilisateur -> {
            throw new ConflitException(utilisateur.getRole() == Role.JUGE
                    ? "Ce juge a deja un compte : affectez-le directement a un hackathon"
                    : "Cet email appartient deja a un compte etudiant ou administrateur");
        });

        Hackathon hackathon = null;
        if (requete.hackathonId() != null) {
            hackathon = chargerHackathon(requete.hackathonId());
            verifierPlaceDansJury(hackathon);
        }

        // Une seule invitation active par email : les anciennes expirent tout de suite
        invitationJugeRepository.findByEmailAndUtiliseeFalse(email)
                .forEach(ancienne -> ancienne.setDateExpiration(LocalDateTime.now()));

        InvitationJuge invitation = new InvitationJuge();
        invitation.setEmail(email);
        invitation.setPrenom(requete.prenom().trim());
        invitation.setNom(requete.nom().trim());
        invitation.setToken(UUID.randomUUID().toString());
        invitation.setDateExpiration(LocalDateTime.now().plusDays(dureeJours));
        invitation.setUtilisee(false);
        invitation.setHackathonId(hackathon != null ? hackathon.getId() : null);
        invitationJugeRepository.save(invitation);

        String lien = baseUrl + invitation.getToken();
        String titre = hackathon != null ? hackathon.getTitre() : null;
        boolean emailEnvoye = emailService.envoyer(email,
                "Invitation a rejoindre le jury InnoHack",
                texteInvitation(invitation, lien, titre));

        return invitationJugeMapper.versResponse(invitation, lien, titre, emailEnvoye);
    }

    @Transactional(readOnly = true)
    public List<InvitationJugeResponse> lister() {
        return invitationJugeRepository.findAllByOrderByDateCreationDesc().stream()
                .map(i -> invitationJugeMapper.versResponse(
                        i, baseUrl + i.getToken(), titreHackathon(i.getHackathonId()), null))
                .toList();
    }

    // ---------- Juge invite (public) ----------

    @Transactional(readOnly = true)
    public InvitationJugeInfoResponse info(String token) {
        InvitationJuge invitation = charger(token);
        return invitationJugeMapper.versInfo(invitation, titreHackathon(invitation.getHackathonId()));
    }

    /** Le juge choisit son mot de passe : son compte est cree, actif. */
    @Transactional
    public UtilisateurResponse accepter(String token, AcceptationJugeRequest requete) {
        InvitationJuge invitation = charger(token);

        if (!invitation.estValide()) {
            throw new RegleMetierException("Cette invitation a expire ou a deja ete utilisee");
        }
        if (utilisateurRepository.existsByEmail(invitation.getEmail())) {
            throw new ConflitException("Un compte existe deja avec cet email");
        }

        Utilisateur juge = new Utilisateur();
        juge.setPrenom(invitation.getPrenom());
        juge.setNom(invitation.getNom());
        juge.setEmail(invitation.getEmail());
        juge.setMotDePasse(passwordEncoder.encode(requete.motDePasse()));
        juge.setRole(Role.JUGE);
        juge.setActif(true);
        utilisateurRepository.save(juge);

        invitation.setUtilisee(true);

        // Ajout au jury prevu, s'il reste une place
        if (invitation.getHackathonId() != null) {
            hackathonRepository.findById(invitation.getHackathonId()).ifPresent(hackathon -> {
                if (!hackathon.juryComplet()
                        && hackathon.calculerStatut(LocalDate.now()) != StatutHackathon.TERMINE) {
                    hackathon.getJuges().add(juge);
                }
            });
        }

        return utilisateurMapper.versResponse(juge);
    }

    // ---------- Interne ----------

    private void verifierPlaceDansJury(Hackathon hackathon) {
        if (hackathon.calculerStatut(LocalDate.now()) == StatutHackathon.TERMINE) {
            throw new RegleMetierException("Ce hackathon est termine");
        }
        if (hackathon.juryComplet()) {
            throw new RegleMetierException("Le jury de ce hackathon est deja complet ("
                    + Hackathon.MAX_JUGES + " juges maximum)");
        }
    }

    private String texteInvitation(InvitationJuge invitation, String lien, String titreHackathon) {
        String pourQuoi = titreHackathon != null
                ? "pour evaluer les projets du hackathon \"" + titreHackathon + "\""
                : "pour evaluer les projets de nos hackathons";

        return """
                Bonjour %s,

                Vous etes invite(e) a rejoindre le jury InnoHack %s.

                Pour accepter, choisissez votre mot de passe en ouvrant ce lien :
                %s

                Ce lien est valable jusqu'au %s.

                A tres bientot,
                L'equipe InnoHack
                """.formatted(invitation.getPrenom(), pourQuoi, lien,
                invitation.getDateExpiration().format(FORMAT_DATE));
    }

    private String titreHackathon(Long hackathonId) {
        if (hackathonId == null) return null;
        return hackathonRepository.findById(hackathonId).map(Hackathon::getTitre).orElse(null);
    }

    private Hackathon chargerHackathon(Long id) {
        return hackathonRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));
    }

    private InvitationJuge charger(String token) {
        return invitationJugeRepository.findByToken(token)
                .orElseThrow(() -> new RessourceIntrouvableException("Invitation introuvable"));
    }
}