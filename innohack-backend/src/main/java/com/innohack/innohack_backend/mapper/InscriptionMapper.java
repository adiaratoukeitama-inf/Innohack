package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.inscription.InscriptionResponse;
import com.innohack.innohack_backend.entity.Equipe;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.entity.Soumission;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class InscriptionMapper {

    /** soumission peut etre null si l'equipe n'a encore rien depose. */
    public InscriptionResponse versResponse(Inscription inscription, Soumission soumission) {
        Hackathon hackathon = inscription.getHackathon();
        Equipe equipe = inscription.getEquipe();

        return new InscriptionResponse(
                inscription.getId(),
                inscription.getDateInscription(),
                inscription.getStatut(),
                inscription.getMotifRefus(),
                hackathon.getId(),
                hackathon.getTitre(),
                hackathon.calculerStatut(LocalDate.now()),
                hackathon.getDateLimiteDepot(),
                equipe.getId(),
                equipe.getNom(),
                equipe.getMembres().size(),
                soumission != null,
                soumission != null ? soumission.getId() : null
        );
    }
}