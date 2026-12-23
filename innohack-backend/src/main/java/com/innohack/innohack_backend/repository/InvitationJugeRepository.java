package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.InvitationJuge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InvitationJugeRepository extends JpaRepository<InvitationJuge, Long> {

    // quand le juge ouvre le lien /invitation-juge/{token}
    Optional<InvitationJuge> findByToken(String token);

    // pour annuler les anciennes invitations quand on reinvite la meme personne
    List<InvitationJuge> findByEmailAndUtiliseeFalse(String email);

    // liste pour l'admin, les plus recentes d'abord
    List<InvitationJuge> findAllByOrderByDateCreationDesc();
}