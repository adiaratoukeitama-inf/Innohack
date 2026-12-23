package com.innohack.innohack_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "invitations_juges")
@Getter
@Setter
@NoArgsConstructor
public class InvitationJuge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(nullable = false, length = 80)
    private String prenom;

    @Column(nullable = false, length = 80)
    private String nom;

    // Code unique place dans le lien : /invitation-juge/{token}
    @Column(nullable = false, unique = true, length = 36)
    private String token;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation;

    @Column(nullable = false)
    private LocalDateTime dateExpiration;

    // true une fois que le juge a cree son compte
    @Column(nullable = false)
    private boolean utilisee;

    // Hackathon auquel le juge sera ajoute en acceptant (facultatif).
    // Simple id, sans relation : l'invitation reste valable meme si le hackathon est supprime.
    private Long hackathonId;

    @PrePersist
    void avantCreation() {
        this.dateCreation = LocalDateTime.now();
    }

    /** Une invitation est utilisable si elle n'a pas servi et n'a pas expire. */
    public boolean estValide() {
        return !utilisee && LocalDateTime.now().isBefore(dateExpiration);
    }
}