package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.MessageJury;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageJuryRepository extends JpaRepository<MessageJury, Long> {

    // historique d'un salon, du plus ancien au plus recent
    List<MessageJury> findByHackathonIdOrderByDateEnvoiAsc(Long hackathonId);
}