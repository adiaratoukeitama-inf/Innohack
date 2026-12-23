package com.innohack.innohack_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "prix")
@Getter
@Setter
@NoArgsConstructor
public class Prix {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 1 = premier prix, 2 = deuxieme...
    @Column(nullable = false)
    private int rang;

    @Column(nullable = false, length = 100)
    private String libelle;

    // En MAD ; null si le prix n'est pas une somme d'argent
    private Integer montant;

    @Column(length = 255)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hackathon_id", nullable = false)
    private Hackathon hackathon;
}