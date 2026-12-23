package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.admin.SuiviHackathonResponse;
import com.innohack.innohack_backend.dto.admin.TableauBordAdminResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.repository.EvaluationRepository;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import com.innohack.innohack_backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
public class TableauBordAdminService {

    private final HackathonRepository hackathonRepository;
    private final InscriptionRepository inscriptionRepository;
    private final SoumissionRepository soumissionRepository;
    private final EvaluationRepository evaluationRepository;
    private final UtilisateurRepository utilisateurRepository;

    public TableauBordAdminService(HackathonRepository hackathonRepository,
                                   InscriptionRepository inscriptionRepository,
                                   SoumissionRepository soumissionRepository,
                                   EvaluationRepository evaluationRepository,
                                   UtilisateurRepository utilisateurRepository) {
        this.hackathonRepository = hackathonRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.soumissionRepository = soumissionRepository;
        this.evaluationRepository = evaluationRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional(readOnly = true)
    public TableauBordAdminResponse tableauDeBord() {
        LocalDate aujourdHui = LocalDate.now();

        // Hackathons actifs : pas encore termines, du plus proche au plus lointain
        List<SuiviHackathonResponse> suivi = hackathonRepository.findAll().stream()
                .filter(h -> h.calculerStatut(aujourdHui) != StatutHackathon.TERMINE)
                .sorted(Comparator.comparing(Hackathon::getDateDebut))
                .map(h -> suivre(h, aujourdHui))
                .toList();

        return new TableauBordAdminResponse(
                suivi.size(),
                inscriptionRepository.countByStatut(StatutInscription.EN_ATTENTE),
                utilisateurRepository.countByRole(Role.JUGE),
                soumissionRepository.count(),
                suivi
        );
    }

    private SuiviHackathonResponse suivre(Hackathon hackathon, LocalDate aujourdHui) {
        Long id = hackathon.getId();
        long projets = soumissionRepository.countByInscriptionHackathonId(id);

        // Une evaluation attendue = un projet note par un juge du jury
        long faites = 0;
        for (Utilisateur juge : hackathon.getJuges()) {
            faites += evaluationRepository.compterProjetsNotes(juge.getId(), id);
        }

        return new SuiviHackathonResponse(
                id,
                hackathon.getTitre(),
                hackathon.calculerStatut(aujourdHui),
                hackathon.getDateDebut(),
                hackathon.getDateFin(),
                inscriptionRepository.countByHackathonIdAndStatut(id, StatutInscription.ACCEPTEE),
                inscriptionRepository.countByHackathonIdAndStatut(id, StatutInscription.EN_ATTENTE),
                hackathon.getJuges().size(),
                projets,
                faites,
                projets * hackathon.getJuges().size()
        );
    }
}