package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.hackathon.CritereResponse;
import com.innohack.innohack_backend.dto.hackathon.HackathonResponse;
import com.innohack.innohack_backend.dto.hackathon.PrixResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Prix;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class HackathonMapper {

    public HackathonResponse versResponse(Hackathon hackathon, long nombreEquipes) {
        List<CritereResponse> criteres = hackathon.getCriteres().stream()
                .map(c -> new CritereResponse(c.getId(), c.getLibelle(), c.getCoefficient()))
                .toList();

        return new HackathonResponse(
                hackathon.getId(),
                hackathon.getTitre(),
                hackathon.getDescription(),
                hackathon.getTheme(),
                hackathon.getImageUrl(),
                hackathon.getDateDebut(),
                hackathon.getDateLimiteDepot(),
                hackathon.getDateFin(),
                hackathon.calculerStatut(LocalDate.now()),
                criteres,
                versPrix(hackathon.getPrix()),
                hackathon.cagnotte(),
                nombreEquipes,
                hackathon.getJuges().size()
        );
    }

    public List<PrixResponse> versPrix(List<Prix> prix) {
        return prix.stream()
                .map(p -> new PrixResponse(p.getRang(), p.getLibelle(), p.getMontant(), p.getDescription()))
                .toList();
    }
}