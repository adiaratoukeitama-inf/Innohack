package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Utilisateur;
import com.innohack.innohack_backend.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    // connexion et verification de l'unicite de l'email
    Optional<Utilisateur> findByEmail(String email);

    boolean existsByEmail(String email);

    // liste des juges pour l'admin
    List<Utilisateur> findByRole(Role role);

    // nombre de comptes d'un role (tableau de bord admin)
    long countByRole(Role role);
}