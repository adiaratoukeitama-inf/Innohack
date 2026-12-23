package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InvitationRepository extends JpaRepository<Invitation, Long> {

    // quand quelqu'un ouvre le lien /rejoindre/{token}
    Optional<Invitation> findByToken(String token);

    // pour desactiver l'ancien lien quand le chef en genere un nouveau
    List<Invitation> findByEquipeIdAndActiveTrue(Long equipeId);
}