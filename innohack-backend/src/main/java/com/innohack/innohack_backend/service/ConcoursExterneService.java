package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.externe.ConcoursExterneResponse;
import com.innohack.innohack_backend.dto.externe.DevpostReponse;
import com.innohack.innohack_backend.dto.externe.KaggleConcours;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class ConcoursExterneService {

    private static final Logger log = LoggerFactory.getLogger(ConcoursExterneService.class);

    private static final Duration DUREE_CACHE = Duration.ofHours(6);
    private static final Duration NOUVEL_ESSAI = Duration.ofMinutes(5);
    private static final int MAX_PAR_SOURCE = 6;

    private final RestClient devpost;
    private final RestClient kaggle; // null si Kaggle n'est pas configure

    private List<ConcoursExterneResponse> cache = List.of();
    private Instant expiration = Instant.EPOCH;

    public ConcoursExterneService(@Value("${app.kaggle.username:}") String kaggleUtilisateur,
                                  @Value("${app.kaggle.key:}") String kaggleCle) {
        this.devpost = RestClient.builder()
                .baseUrl("https://devpost.com")
                .defaultHeader(HttpHeaders.USER_AGENT, "InnoHack")
                .build();

        this.kaggle = (kaggleUtilisateur.isBlank() || kaggleCle.isBlank())
                ? null
                : RestClient.builder()
                        .baseUrl("https://www.kaggle.com/api/v1")
                        .defaultHeader(HttpHeaders.USER_AGENT, "InnoHack")
                        .defaultHeaders(entetes -> entetes.setBasicAuth(kaggleUtilisateur, kaggleCle))
                        .build();
    }

    /** Concours externes, depuis le cache s'il est encore frais. */
    public synchronized List<ConcoursExterneResponse> lister() {
        if (Instant.now().isBefore(expiration)) {
            return cache;
        }

        List<ConcoursExterneResponse> nouveaux = new ArrayList<>();
        nouveaux.addAll(depuisDevpost());
        nouveaux.addAll(depuisKaggle());

        if (nouveaux.isEmpty()) {
            // Les deux sources ont echoue : on garde l'ancien resultat et on reessaiera bientot
            expiration = Instant.now().plus(NOUVEL_ESSAI);
            return cache;
        }

        cache = List.copyOf(nouveaux);
        expiration = Instant.now().plus(DUREE_CACHE);
        return cache;
    }

    // ---------- Devpost ----------

    private List<ConcoursExterneResponse> depuisDevpost() {
        try {
            DevpostReponse reponse = devpost.get()
                    .uri(construction -> construction.path("/api/hackathons")
                            .queryParam("status[]", "open")
                            .build())
                    .retrieve()
                    .body(DevpostReponse.class);

            if (reponse == null || reponse.hackathons() == null) {
                return List.of();
            }

            return reponse.hackathons().stream()
                    .limit(MAX_PAR_SOURCE)
                    .map(h -> new ConcoursExterneResponse(
                            "Devpost",
                            h.title(),
                            h.url(),
                            adresseComplete(h.miniature()),
                            h.organisateur(),
                            h.themes() == null ? List.of() : h.themes().stream().map(DevpostReponse.Theme::name).toList(),
                            sansHtml(h.prix()),
                            h.tempsRestant(),
                            null,
                            h.inscrits()))
                    .toList();
        } catch (RestClientException e) {
            log.warn("Devpost indisponible : {}", e.getMessage());
            return List.of();
        }
    }

    // ---------- Kaggle ----------

    private List<ConcoursExterneResponse> depuisKaggle() {
        if (kaggle == null) {
            return List.of();
        }
        try {
            List<KaggleConcours> concours = kaggle.get()
                    .uri("/competitions/list")
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<KaggleConcours>>() {
                    });

            if (concours == null) {
                return List.of();
            }

            return concours.stream()
                    .limit(MAX_PAR_SOURCE)
                    .map(c -> new ConcoursExterneResponse(
                            "Kaggle",
                            c.title(),
                            lienKaggle(c),
                            null,
                            "Kaggle",
                            c.category() == null ? List.of() : List.of(c.category()),
                            c.reward(),
                            null,
                            c.deadline(),
                            c.teamCount()))
                    .toList();
        } catch (RestClientException e) {
            log.warn("Kaggle indisponible : {}", e.getMessage());
            return List.of();
        }
    }

    // ---------- Outils ----------

    /** Devpost renvoie parfois des adresses sans protocole : //images... */
    private String adresseComplete(String adresse) {
        if (adresse == null || adresse.isBlank()) return null;
        return adresse.startsWith("//") ? "https:" + adresse : adresse;
    }

       /** Le prix Devpost contient du HTML : $<span ...>10,000</span> -> $10,000 (et rien si c'est 0). */
    private String sansHtml(String texte) {
        if (texte == null) return null;
        String propre = texte.replaceAll("<[^>]*>", "").trim();
        if (propre.isEmpty() || propre.matches("\\D*0")) {
            return null;
        }
        return propre;
    }

    private String lienKaggle(KaggleConcours c) {
        if (c.url() != null && !c.url().isBlank()) {
            return c.url().startsWith("http") ? c.url() : "https://www.kaggle.com" + c.url();
        }
        if (c.ref() != null && c.ref().startsWith("http")) {
            return c.ref();
        }
        return "https://www.kaggle.com/competitions/" + c.ref();
    }
}