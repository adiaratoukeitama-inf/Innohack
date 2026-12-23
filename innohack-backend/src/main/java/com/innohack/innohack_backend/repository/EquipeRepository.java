package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Equipe;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EquipeRepository extends JpaRepository<Equipe, Long> {

    // toutes les equipes dont l'utilisateur est membre (chef compris)
    List<Equipe> findByMembresId(Long utilisateurId);
}