package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.soumission.SoumissionResponse;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Soumission;
import org.springframework.stereotype.Component;

@Component
public class SoumissionMapper {

    public SoumissionResponse versResponse(Soumission soumission) {
        Inscription inscription = soumission.getInscription();

        return new SoumissionResponse(
                soumission.getId(),
                soumission.getTitre(),
                soumission.getDescription(),
                soumission.getLienGithub(),
                soumission.getCheminRapport() != null,
                soumission.getDateDepot(),
                soumission.getDateModification(),
                inscription.getId(),
                inscription.getEquipe().getNom(),
                inscription.getHackathon().getTitre()
        );
    }
}