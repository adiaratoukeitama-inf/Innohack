package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Hackathon;
import com.innohack.innohack_backend.enums.StatutHackathon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HackathonRepository extends JpaRepository<Hackathon, Long> {

    // liste publique filtree par statut, les plus proches en premier
    List<Hackathon> findByStatutOrderByDateDebutAsc(StatutHackathon statut);

    // liste complete, les plus recents en premier
    List<Hackathon> findAllByOrderByDateDebutDesc();

    // hackathons affectes a un juge
    List<Hackathon> findByJugesId(Long jugeId);
}