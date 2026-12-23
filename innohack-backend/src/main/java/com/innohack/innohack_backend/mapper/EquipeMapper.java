package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.equipe.EquipeResponse;
import com.innohack.innohack_backend.dto.equipe.MembreResponse;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Utilisateur;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;

@Component
public class EquipeMapper {

    public EquipeResponse versResponse(Equipe equipe) {
        Long chefId = equipe.getChef().getId();

        // Le chef en premier, puis les membres par ordre alphabetique
        List<MembreResponse> membres = equipe.getMembres().stream()
                .sorted(Comparator.comparing((Utilisateur u) -> !u.getId().equals(chefId))
                        .thenComparing(Utilisateur::getNom))
                .map(u -> new MembreResponse(
                        u.getId(), u.getNom(), u.getPrenom(), u.getEmail(), u.getId().equals(chefId)))
                .toList();

        return new EquipeResponse(
                equipe.getId(),
                equipe.getNom(),
                equipe.getDateCreation(),
                chefId,
                membres,
                membres.size(),
                Equipe.MAX_MEMBRES
        );
    }
}