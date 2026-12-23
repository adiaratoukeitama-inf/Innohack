package com.innohack.innohack_backend.entity;

import com.innohack.innohack_backend.enums.StatutInscription;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "inscriptions",
        // une equipe ne s'inscrit qu'une fois au meme hackathon
        uniqueConstraints = @UniqueConstraint(columnNames = {"equipe_id", "hackathon_id"})
)
@Getter
@Setter
@NoArgsConstructor
public class Inscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateInscription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutInscription statut;

    // Explication donnee par l'admin en cas de refus (facultative)
    @Column(length = 500)
    private String motifRefus;
        // Photo de groupe de l'equipe, ajoutee par l'admin (avec l'accord de l'equipe)
    @Column(length = 500)
    private String photoEquipeUrl;

    private LocalDateTime dateDecision;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipe_id", nullable = false)
    private Equipe equipe;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hackathon_id", nullable = false)
    private Hackathon hackathon;

    @PrePersist
    void avantCreation() {
        this.dateInscription = LocalDateTime.now();
        if (this.statut == null) {
            this.statut = StatutInscription.EN_ATTENTE;
        }
    }
}