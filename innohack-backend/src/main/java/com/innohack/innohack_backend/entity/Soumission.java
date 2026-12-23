package com.innohack.innohack_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "soumissions")
@Getter
@Setter
@NoArgsConstructor
public class Soumission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String titre;

    @Column(nullable = false, length = 3000)
    private String description;

    @Column(nullable = false)
    private String lienGithub;

    // Chemin du PDF sur le serveur (le fichier lui-meme n'est pas en base)
    private String cheminRapport;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateDepot;

    private LocalDateTime dateModification;

    // unique = true : un seul projet par inscription, donc par equipe et par hackathon
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "inscription_id", nullable = false, unique = true)
    private Inscription inscription;

    @PrePersist
    void avantCreation() {
        this.dateDepot = LocalDateTime.now();
    }

    @PreUpdate
    void avantModification() {
        this.dateModification = LocalDateTime.now();
    }
}