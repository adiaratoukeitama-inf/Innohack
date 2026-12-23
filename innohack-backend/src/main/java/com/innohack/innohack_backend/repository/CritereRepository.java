package com.innohack.innohack_backend.repository;

import com.innohack.innohack_backend.entity.Critere;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CritereRepository extends JpaRepository<Critere, Long> {

    List<Critere> findByHackathonId(Long hackathonId);
}