package com.innohack.innohack_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "invitations")
@Getter
@Setter
@NoArgsConstructor
public class Invitation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Code unique place dans le lien : /rejoindre/{token}
    @Column(nullable = false, unique = true, length = 36)
    private String token;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation;

    @Column(nullable = false)
    private LocalDateTime dateExpiration;

    // false quand le chef desactive le lien ou en genere un nouveau
    @Column(nullable = false)
    private boolean active;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipe_id", nullable = false)
    private Equipe equipe;

    @PrePersist
    void avantCreation() {
        this.dateCreation = LocalDateTime.now();
    }

    /** Un lien est utilisable s'il est actif et pas encore expire. */
    public boolean estValide() {
        return active && LocalDateTime.now().isBefore(dateExpiration);
    }
}