package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.auth.UtilisateurResponse;
import com.innohack.innohack_backend.entity.Utilisateur;
import org.springframework.stereotype.Component;

@Component
public class UtilisateurMapper {

    public UtilisateurResponse versResponse(Utilisateur utilisateur) {
        return new UtilisateurResponse(
                utilisateur.getId(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getRole().name(),
                utilisateur.isActif()
        );
    }
}