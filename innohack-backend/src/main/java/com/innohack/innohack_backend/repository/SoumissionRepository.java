package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Soumission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SoumissionRepository extends JpaRepository<Soumission, Long> {

    // le projet depose pour une inscription (s'il existe)
    Optional<Soumission> findByInscriptionId(Long inscriptionId);

    // tous les projets d'un hackathon, pour les juges et l'admin
    List<Soumission> findByInscriptionHackathonId(Long hackathonId);

    // nombre de projets deposes pour un hackathon
    long countByInscriptionHackathonId(Long hackathonId);
}