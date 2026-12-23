package com.innohack.innohack_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "equipes")
@Getter
@Setter
@NoArgsConstructor
public class Equipe {

    public static final int MIN_MEMBRES = 2;
    public static final int MAX_MEMBRES = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, updatable = false)
    private LocalDate dateCreation;

    // Le chef de l'equipe (il fait aussi partie des membres)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "chef_id", nullable = false)
    private Utilisateur chef;

    // Tous les membres de l'equipe, chef compris
    @ManyToMany
    @JoinTable(
            name = "equipe_membres",
            joinColumns = @JoinColumn(name = "equipe_id"),
            inverseJoinColumns = @JoinColumn(name = "utilisateur_id")
    )
    private Set<Utilisateur> membres = new HashSet<>();

    //  les invitations n'existent pas sans leur equipe
    @OneToMany(mappedBy = "equipe", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Invitation> invitations = new ArrayList<>();

    @PrePersist
    void avantCreation() {
        this.dateCreation = LocalDate.now();
    }

    public boolean estComplete() {
        return membres.size() >= MAX_MEMBRES;
    }

    public boolean contientMembre(Long utilisateurId) {
        return membres.stream().anyMatch(m -> m.getId().equals(utilisateurId));
    }
}