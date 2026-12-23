package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.auth.MotDePasseRequest;
import com.innohack.innohack_backend.dto.auth.ProfilRequest;
import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.UtilisateurMapper;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final UtilisateurMapper utilisateurMapper;

    public UtilisateurService(UtilisateurRepository utilisateurRepository,
                              PasswordEncoder passwordEncoder,
                              UtilisateurMapper utilisateurMapper) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.utilisateurMapper = utilisateurMapper;
    }

    @Transactional(readOnly = true)
    public UtilisateurResponse profil(String email) {
        return utilisateurMapper.versResponse(charger(email));
    }

    @Transactional
    public UtilisateurResponse modifierProfil(String email, ProfilRequest requete) {
        Utilisateur utilisateur = charger(email);
        utilisateur.setPrenom(requete.prenom().trim());
        utilisateur.setNom(requete.nom().trim());
        return utilisateurMapper.versResponse(utilisateur);
    }

    @Transactional
    public void changerMotDePasse(String email, MotDePasseRequest requete) {
        Utilisateur utilisateur = charger(email);

        if (!passwordEncoder.matches(requete.ancienMotDePasse(), utilisateur.getMotDePasse())) {
            throw new RegleMetierException("Le mot de passe actuel est incorrect");
        }
        if (passwordEncoder.matches(requete.nouveauMotDePasse(), utilisateur.getMotDePasse())) {
            throw new RegleMetierException("Le nouveau mot de passe doit etre different de l'actuel");
        }

        utilisateur.setMotDePasse(passwordEncoder.encode(requete.nouveauMotDePasse()));
    }

    private Utilisateur charger(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RessourceIntrouvableException("Utilisateur introuvable"));
    }
}