package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Inscription;
import com.innohack.innohack_backend.enums.StatutInscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {

    // une equipe ne s'inscrit qu'une fois au meme hackathon
    boolean existsByEquipeIdAndHackathonId(Long equipeId, Long hackathonId);

    List<Inscription> findByHackathonId(Long hackathonId);

    List<Inscription> findByEquipeId(Long equipeId);

    // tableau de bord etudiant : les inscriptions de toutes ses equipes
    List<Inscription> findByEquipeMembresIdOrderByDateInscriptionDesc(Long utilisateurId);

    // admin : les demandes par statut, les plus anciennes d'abord
    List<Inscription> findByStatutOrderByDateInscriptionAsc(StatutInscription statut);

    // regle 12 : on ne supprime pas un hackathon qui a des inscriptions
    long countByHackathonId(Long hackathonId);

    // nombre d'equipes acceptees sur un hackathon
    long countByHackathonIdAndStatut(Long hackathonId, StatutInscription statut);

    long countByStatut(StatutInscription statut);

    // regles 4 et 15 : un etudiant ne peut pas etre dans deux equipes inscrites au meme hackathon
    // (les demandes refusees ne comptent pas)
    boolean existsByHackathonIdAndEquipeMembresIdAndStatutNot(Long hackathonId, Long utilisateurId,
                                                              StatutInscription statut);
}