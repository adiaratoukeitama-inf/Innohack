package com.innohack.innohack_backend.config;

import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class InitialisationDonnees implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final String emailAdmin;
    private final String motDePasseAdmin;

    public InitialisationDonnees(UtilisateurRepository utilisateurRepository,
                                 PasswordEncoder passwordEncoder,
                                 @Value("${app.admin.email}") String emailAdmin,
                                 @Value("${app.admin.mot-de-passe}") String motDePasseAdmin) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailAdmin = emailAdmin;
        this.motDePasseAdmin = motDePasseAdmin;
    }

    @Override
    public void run(String... args) {
        if (utilisateurRepository.existsByEmail(emailAdmin)) {
            return; // l'admin existe deja, on ne fait rien
        }

        Utilisateur admin = new Utilisateur();
        admin.setNom("Admin");
        admin.setPrenom("InnoHack");
        admin.setEmail(emailAdmin);
        admin.setMotDePasse(passwordEncoder.encode(motDePasseAdmin));
        admin.setRole(Role.ADMIN);
        admin.setActif(true);

        utilisateurRepository.save(admin);
        System.out.println(">>> Compte administrateur cree : " + emailAdmin);
    }
}