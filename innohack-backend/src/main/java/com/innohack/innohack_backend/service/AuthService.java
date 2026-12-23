package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.auth.AuthResponse;
import com.innohack.innohack_backend.dto.auth.LoginRequest;
import com.innohack.innohack_backend.dto.auth.RegisterRequest;
import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.exception.ConflitException;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.UtilisateurMapper;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import com.innohack.innohack_backend.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UtilisateurMapper utilisateurMapper;

    public AuthService(UtilisateurRepository utilisateurRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       UtilisateurMapper utilisateurMapper) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.utilisateurMapper = utilisateurMapper;
    }

    /** Inscription publique : uniquement des etudiants (les juges sont invites par l'admin). */
    @Transactional
    public UtilisateurResponse inscrire(RegisterRequest requete) {
        if (requete.role() != Role.ETUDIANT) {
            throw new RegleMetierException(
                    "Seuls les etudiants peuvent creer un compte. Les juges sont invites par l'administrateur.");
        }

        String email = normaliserEmail(requete.email());
        if (utilisateurRepository.existsByEmail(email)) {
            throw new ConflitException("Cet email est deja utilise");
        }

        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setNom(requete.nom().trim());
        utilisateur.setPrenom(requete.prenom().trim());
        utilisateur.setEmail(email);
        utilisateur.setMotDePasse(passwordEncoder.encode(requete.motDePasse()));
        utilisateur.setRole(Role.ETUDIANT);
        utilisateur.setActif(true);

        Utilisateur enregistre = utilisateurRepository.save(utilisateur);
        return utilisateurMapper.versResponse(enregistre);
    }


    /** Connexion : verifie email + mot de passe, puis renvoie un jeton. */
    public AuthResponse connecter(LoginRequest requete) {
        String email = normaliserEmail(requete.email());

        // Lance BadCredentialsException (mauvais identifiants) ou DisabledException (juge non valide)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, requete.motDePasse()));

        Utilisateur utilisateur = trouverParEmail(email);
        String token = jwtService.genererToken(utilisateur.getEmail(), utilisateur.getRole().name());

        return new AuthResponse(
                token,
                utilisateur.getId(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getRole().name()
        );
    }

    /** Renvoie le profil de l'utilisateur connecte. */
    public UtilisateurResponse profil(String email) {
        return utilisateurMapper.versResponse(trouverParEmail(email));
    }

    private Utilisateur trouverParEmail(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));
    }

    private String normaliserEmail(String email) {
        return email.trim().toLowerCase();
    }
}