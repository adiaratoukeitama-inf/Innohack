package com.innohack.innohack_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "evaluations",
        // un juge donne une seule note par critere et par projet
        uniqueConstraints = @UniqueConstraint(columnNames = {"juge_id", "soumission_id", "critere_id"})
)
@Getter
@Setter
@NoArgsConstructor
public class Evaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private double note;

    @Column(length = 1000)
    private String commentaire;

    @Column(nullable = false)
    private LocalDateTime dateEvaluation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "soumission_id", nullable = false)
    private Soumission soumission;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "critere_id", nullable = false)
    private Critere critere;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "juge_id", nullable = false)
    private Utilisateur juge;

    @PrePersist
    @PreUpdate
    void horodater() {
        this.dateEvaluation = LocalDateTime.now();
    }
}