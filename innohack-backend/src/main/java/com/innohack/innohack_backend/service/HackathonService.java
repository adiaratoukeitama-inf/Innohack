package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.hackathon.CritereRequest;
import com.innohack.innohack_backend.dto.hackathon.HackathonRequest;
import com.innohack.innohack_backend.dto.hackathon.HackathonResponse;
import com.innohack.innohack_backend.dto.hackathon.PrixRequest;
import com.innohack.innohack_backend.dto.hackathon.StatistiquesResponse;
import com.innohack.innohack_backend.entity.Critere;
import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.entity.Prix;
import com.innohack.innohack_backend.enums.StatutHackathon;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import com.innohack.innohack_backend.mapper.HackathonMapper;
import com.innohack.innohack_backend.repository.HackathonRepository;
import com.innohack.innohack_backend.repository.InscriptionRepository;
import com.innohack.innohack_backend.repository.SoumissionRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class HackathonService {

    private final HackathonRepository hackathonRepository;
    private final InscriptionRepository inscriptionRepository;
    private final SoumissionRepository soumissionRepository;
    private final HackathonMapper hackathonMapper;

    public HackathonService(HackathonRepository hackathonRepository,
                            InscriptionRepository inscriptionRepository,
                            SoumissionRepository soumissionRepository,
                            HackathonMapper hackathonMapper) {
        this.hackathonRepository = hackathonRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.soumissionRepository = soumissionRepository;
        this.hackathonMapper = hackathonMapper;
    }

    // ---------- Lecture (public) ----------

    @Transactional(readOnly = true)
    public List<HackathonResponse> lister(StatutHackathon statut) {
        List<Hackathon> hackathons = (statut == null)
                ? hackathonRepository.findAllByOrderByDateDebutDesc()
                : hackathonRepository.findByStatutOrderByDateDebutAsc(statut);

        return hackathons.stream().map(this::versResponse).toList();
    }

    @Transactional(readOnly = true)
    public HackathonResponse trouver(Long id) {
        return versResponse(charger(id));
    }

    /** Chiffres cles affiches sur la page d'accueil. */
    @Transactional(readOnly = true)
    public StatistiquesResponse statistiques() {
        return new StatistiquesResponse(
                hackathonRepository.count(),
                inscriptionRepository.countByStatut(StatutInscription.ACCEPTEE),
                soumissionRepository.count()
        );
    }

    // ---------- Ecriture (admin) ----------

    @Transactional
    public HackathonResponse creer(HackathonRequest requete) {
        verifierDates(requete);

        Hackathon hackathon = new Hackathon();
        remplir(hackathon, requete);
        for (CritereRequest c : requete.criteres()) {
            hackathon.ajouterCritere(nouveauCritere(c));
        }
        remplacerPrix(hackathon, requete);

        return versResponse(hackathonRepository.save(hackathon));
    }

    @Transactional
    public HackathonResponse modifier(Long id, HackathonRequest requete) {
        Hackathon hackathon = charger(id);

        if (hackathon.calculerStatut(LocalDate.now()) != StatutHackathon.OUVERT) {
            throw new RegleMetierException("Un hackathon deja commence ne peut plus etre modifie");
        }
        verifierDates(requete);

        remplir(hackathon, requete);
        // On remplace les criteres : orphanRemoval supprime les anciens en base
        hackathon.getCriteres().clear();
        for (CritereRequest c : requete.criteres()) {
            hackathon.ajouterCritere(nouveauCritere(c));
        }
        remplacerPrix(hackathon, requete);

        return versResponse(hackathon);
    }

    @Transactional
    public void supprimer(Long id) {
        Hackathon hackathon = charger(id);

        // Regle 12 : toute demande, meme en attente, empeche la suppression
        if (inscriptionRepository.countByHackathonId(id) > 0) {
            throw new RegleMetierException("Impossible de supprimer un hackathon qui a des equipes inscrites");
        }
        hackathonRepository.delete(hackathon);
    }

    // ---------- Tache planifiee (regle 1) ----------

    /** Chaque nuit a 00h05 : met a jour le statut de tous les hackathons selon les dates. */
    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void mettreAJourStatuts() {
        LocalDate aujourdHui = LocalDate.now();
        for (Hackathon hackathon : hackathonRepository.findAll()) {
            StatutHackathon nouveau = hackathon.calculerStatut(aujourdHui);
            if (nouveau != hackathon.getStatut()) {
                hackathon.setStatut(nouveau);
            }
        }
    }

    // ---------- Methodes internes ----------

    private Hackathon charger(Long id) {
        return hackathonRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("Hackathon introuvable"));
    }

    private void verifierDates(HackathonRequest requete) {
        if (requete.dateLimiteDepot().isBefore(requete.dateDebut())) {
            throw new RegleMetierException("La date limite de depot doit etre apres la date de debut");
        }
        if (requete.dateFin().isBefore(requete.dateLimiteDepot())) {
            throw new RegleMetierException("La date de fin doit etre apres la date limite de depot");
        }
    }

    private void remplir(Hackathon hackathon, HackathonRequest requete) {
        hackathon.setTitre(requete.titre().trim());
        hackathon.setDescription(requete.description().trim());
        hackathon.setTheme(requete.theme());
        hackathon.setImageUrl(requete.imageUrl() == null || requete.imageUrl().isBlank()
                ? null
                : requete.imageUrl().trim());
        hackathon.setDateDebut(requete.dateDebut());
        hackathon.setDateLimiteDepot(requete.dateLimiteDepot());
        hackathon.setDateFin(requete.dateFin());
        hackathon.setStatut(hackathon.calculerStatut(LocalDate.now()));
    }

    private Critere nouveauCritere(CritereRequest requete) {
        Critere critere = new Critere();
        critere.setLibelle(requete.libelle().trim());
        critere.setCoefficient(requete.coefficient());
        return critere;
    }

    /** Remplace tous les prix par ceux de la requete, dans l'ordre (1er, 2e, 3e...). */
    private void remplacerPrix(Hackathon hackathon, HackathonRequest requete) {
        hackathon.getPrix().clear();
        if (requete.prix() == null) {
            return;
        }
        for (PrixRequest p : requete.prix()) {
            Prix prix = new Prix();
            prix.setLibelle(p.libelle().trim());
            prix.setMontant(p.montant());
            prix.setDescription(p.description() == null || p.description().isBlank()
                    ? null
                    : p.description().trim());
            hackathon.ajouterPrix(prix);
        }
    }

    /** Le nombre d'equipes affiche ne compte que les equipes acceptees. */
    private HackathonResponse versResponse(Hackathon hackathon) {
        long nombreEquipes = inscriptionRepository.countByHackathonIdAndStatut(
                hackathon.getId(), StatutInscription.ACCEPTEE);
        return hackathonMapper.versResponse(hackathon, nombreEquipes);
    }
}