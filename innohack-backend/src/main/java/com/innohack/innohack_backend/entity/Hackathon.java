package com.innohack.innohack_backend.entity;

import com.innohack.innohack_backend.enums.StatutHackathon;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Entity
@Table(name = "hackathons")
@Getter
@Setter
@NoArgsConstructor
public class Hackathon {

    public static final int MAX_JUGES = 4;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String titre;

    @Column(nullable = false, length = 3000)
    private String description;

    @Column(length = 100)
    private String theme;

    // Adresse d'une image de fond (facultative)
    @Column(length = 500)
    private String imageUrl;

    // Debut du hackathon : les inscriptions se ferment ce jour-la
    @Column(nullable = false)
    private LocalDate dateDebut;

    @Column(nullable = false)
    private LocalDate dateLimiteDepot;

    @Column(nullable = false)
    private LocalDate dateFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutHackathon statut;

    // Les juges affectes a ce hackathon (4 au maximum)
    @ManyToMany
    @JoinTable(
            name = "hackathon_juges",
            joinColumns = @JoinColumn(name = "hackathon_id"),
            inverseJoinColumns = @JoinColumn(name = "juge_id")
    )
    private Set<Utilisateur> juges = new HashSet<>();

    // Composition : les criteres n'existent pas sans leur hackathon
    @OneToMany(mappedBy = "hackathon", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Critere> criteres = new ArrayList<>();

    // Composition : les prix, du premier au dernier
    @OneToMany(mappedBy = "hackathon", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("rang ASC")
    private List<Prix> prix = new ArrayList<>();

    /** Calcule le statut a partir des dates. */
    public StatutHackathon calculerStatut(LocalDate aujourdHui) {
        if (aujourdHui.isBefore(dateDebut)) {
            return StatutHackathon.OUVERT;
        }
        if (!aujourdHui.isAfter(dateFin)) {
            return StatutHackathon.EN_COURS;
        }
        return StatutHackathon.TERMINE;
    }

    /** Ajoute un critere en remplissant les deux cotes de la relation. */
    public void ajouterCritere(Critere critere) {
        criteres.add(critere);
        critere.setHackathon(this);
    }

    /** Ajoute un prix a la fin de la liste : son rang est sa position. */
    public void ajouterPrix(Prix nouveauPrix) {
        nouveauPrix.setRang(prix.size() + 1);
        nouveauPrix.setHackathon(this);
        prix.add(nouveauPrix);
    }

    /** Somme des prix en argent. */
    public long cagnotte() {
        return prix.stream()
                .map(Prix::getMontant)
                .filter(Objects::nonNull)
                .mapToLong(Integer::longValue)
                .sum();
    }

    public boolean aPourJuge(Long jugeId) {
        return juges.stream().anyMatch(j -> j.getId().equals(jugeId));
    }

    public boolean juryComplet() {
        return juges.size() >= MAX_JUGES;
    }
}