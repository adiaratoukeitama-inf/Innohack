package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.classement.LigneClassementResponse;
import com.innohack.innohack_backend.dto.classement.ResultatHackathonResponse;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Soumission;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.HackathonMapper;
import com.innohack.innohack_backend.repository.EvaluationRepository;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import com.innohack.innohack_backend.repository.projection.ClassementProjection;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ClassementService {

    private static final int TAILLE_PODIUM = 3;

    private final HackathonRepository hackathonRepository;
    private final EvaluationRepository evaluationRepository;
    private final SoumissionRepository soumissionRepository;
    private final InscriptionRepository inscriptionRepository;
    private final HackathonMapper hackathonMapper;

    public ClassementService(HackathonRepository hackathonRepository,
                             EvaluationRepository evaluationRepository,
                             SoumissionRepository soumissionRepository,
                             InscriptionRepository inscriptionRepository,
                             HackathonMapper hackathonMapper) {
        this.hackathonRepository = hackathonRepository;
        this.evaluationRepository = evaluationRepository;
        this.soumissionRepository = soumissionRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.hackathonMapper = hackathonMapper;
    }

    /** Classement public : seulement quand le hackathon est termine. */
    @Transactional(readOnly = true)
    public List<LigneClassementResponse> classementPublic(Long hackathonId) {
        Hackathon hackathon = charger(hackathonId);
        if (hackathon.calculerStatut(LocalDate.now()) != StatutHackathon.TERMINE) {
            throw new RegleMetierException("Le classement sera publie a la fin du hackathon");
        }
        return calculer(hackathonId);
    }

    /** Classement pour l'admin : a tout moment, pour suivre l'avancement. */
    @Transactional(readOnly = true)
    public List<LigneClassementResponse> classementAdmin(Long hackathonId) {
        charger(hackathonId);
        return calculer(hackathonId);
    }

    /** Page Resultats : tous les hackathons termines, du plus recent au plus ancien, avec podium et prix. */
    @Transactional(readOnly = true)
    public List<ResultatHackathonResponse> resultats() {
        LocalDate aujourdHui = LocalDate.now();

        return hackathonRepository.findAll().stream()
                .filter(h -> h.calculerStatut(aujourdHui) == StatutHackathon.TERMINE)
                .sorted(Comparator.comparing(Hackathon::getDateFin).reversed())
                .map(h -> {
                    List<LigneClassementResponse> classement = calculer(h.getId());
                    return new ResultatHackathonResponse(
                            h.getId(),
                            h.getTitre(),
                            h.getTheme(),
                            h.getImageUrl(),
                            h.getDateFin(),
                            inscriptionRepository.countByHackathonIdAndStatut(h.getId(), StatutInscription.ACCEPTEE),
                            classement.size(),
                            classement.stream().limit(TAILLE_PODIUM).toList(),
                            hackathonMapper.versPrix(h.getPrix()),
                            h.cagnotte()
                    );
                })
                .toList();
    }

    // ---------- Interne ----------

    private List<LigneClassementResponse> calculer(Long hackathonId) {
        // Moyennes ponderees, deja triees de la meilleure a la moins bonne
        List<ClassementProjection> moyennes = evaluationRepository.calculerClassement(hackathonId);

        // On charge les projets concernes en une seule requete
        List<Long> ids = moyennes.stream().map(ClassementProjection::getSoumissionId).toList();
        Map<Long, Soumission> soumissions = soumissionRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Soumission::getId, Function.identity()));

        List<LigneClassementResponse> classement = new ArrayList<>();
        int rang = 1;
        for (ClassementProjection ligne : moyennes) {
            Soumission soumission = soumissions.get(ligne.getSoumissionId());
                      classement.add(new LigneClassementResponse(
                    rang++,
                    soumission.getId(),
                    soumission.getTitre(),
                    soumission.getInscription().getEquipe().getNom(),
                    arrondir(ligne.getMoyenne()),
                    soumission.getInscription().getId(),
                    soumission.getInscription().getPhotoEquipeUrl()));
        }
        return classement;
    }

    private double arrondir(double valeur) {
        return Math.round(valeur * 100) / 100.0;
    }

    private Hackathon charger(Long id) {
        return hackathonRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));
    }
}