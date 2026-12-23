package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Evaluation;
import com.innohack.innohack_backend.repository.projection.ClassementProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {

    // retrouver la note existante pour la remplacer 
    Optional<Evaluation> findByJugeIdAndSoumissionIdAndCritereId(Long jugeId, Long soumissionId, Long critereId);

    // les notes d'un juge sur un projet, pour pre-remplir son formulaire
    List<Evaluation> findByJugeIdAndSoumissionId(Long jugeId, Long soumissionId);

    // nombre de projets differents deja notes par un juge sur un hackathon
    @Query("""
            select count(distinct e.soumission.id) from Evaluation e
            where e.juge.id = :jugeId and e.soumission.inscription.hackathon.id = :hackathonId
            """)
    long compterProjetsNotes(@Param("jugeId") Long jugeId, @Param("hackathonId") Long hackathonId);

    /*
     * Moyenne ponderee de chaque projet, tous juges confondus :
     * somme(note x coefficient) / somme(coefficients).
     * La moyenne n'est pas stockee, elle est recalculee a chaque appel.
     */
    @Query("""
            select e.soumission.id as soumissionId,
                   sum(e.note * e.critere.coefficient) / sum(e.critere.coefficient) as moyenne
            from Evaluation e
            where e.soumission.inscription.hackathon.id = :hackathonId
            group by e.soumission.id
            order by moyenne desc
            """)
    List<ClassementProjection> calculerClassement(@Param("hackathonId") Long hackathonId);
}