package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.externe.DepotGithub;
import com.innohack.innohack_backend.dto.externe.GithubDepotResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class GithubService {

    private static final Logger log = LoggerFactory.getLogger(GithubService.class);

    // https://github.com/{proprietaire}/{depot}, avec ou sans .git ni / final
    private static final Pattern LIEN_DEPOT =
            Pattern.compile("^https?://(?:www\\.)?github\\.com/([\\w.-]+)/([\\w.-]+?)(?:\\.git)?/?(?:[#?].*)?$");
    // Dans l'en-tete Link : ...?per_page=1&page=245>; rel="last"
    private static final Pattern DERNIERE_PAGE = Pattern.compile("[?&]page=(\\d+)>;\\s*rel=\"last\"");

    private static final Duration DUREE_CACHE = Duration.ofMinutes(15);
    private static final int NOMBRE_LANGAGES = 5;

    private record EntreeCache(GithubDepotResponse valeur, Instant expiration) {
    }

    private final RestClient restClient;
    private final Map<String, EntreeCache> cache = new ConcurrentHashMap<>();

    public GithubService(@Value("${app.github.token:}") String token) {
        RestClient.Builder builder = RestClient.builder()
                .baseUrl("https://api.github.com")
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader("X-GitHub-Api-Version", "2022-11-28")
                .defaultHeader(HttpHeaders.USER_AGENT, "InnoHack");
        if (!token.isBlank()) {
            builder.defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        this.restClient = builder.build();
    }

    /** Informations d'un depot a partir de son lien. Ne lance jamais d'exception. */
    public GithubDepotResponse infosDepot(String lien) {
        Matcher morceaux = LIEN_DEPOT.matcher(lien == null ? "" : lien.trim());
        if (!morceaux.matches()) {
            return GithubDepotResponse.indisponible("Ce lien ne correspond pas a un depot GitHub");
        }
        String proprietaire = morceaux.group(1);
        String depot = morceaux.group(2);
        String cle = (proprietaire + "/" + depot).toLowerCase();

        // 1. Deja en cache et encore frais ?
        EntreeCache enCache = cache.get(cle);
        if (enCache != null && Instant.now().isBefore(enCache.expiration())) {
            return enCache.valeur();
        }

        // 2. Sinon, on interroge GitHub
        GithubDepotResponse reponse = interroger(proprietaire, depot);
        if (reponse.disponible()) {
            cache.put(cle, new EntreeCache(reponse, Instant.now().plus(DUREE_CACHE)));
        }
        return reponse;
    }

    // ---------- Appels a GitHub ----------

    private GithubDepotResponse interroger(String proprietaire, String nom) {
        try {
            DepotGithub depot = restClient.get()
                    .uri("/repos/{proprietaire}/{nom}", proprietaire, nom)
                    .retrieve()
                    .body(DepotGithub.class);

            Map<String, Long> octetsParLangage = restClient.get()
                    .uri("/repos/{proprietaire}/{nom}/languages", proprietaire, nom)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Long>>() {
                    });

            return new GithubDepotResponse(
                    true,
                    null,
                    depot.nomComplet(),
                    depot.description(),
                    depot.url(),
                    depot.langage(),
                    enPourcentages(octetsParLangage),
                    depot.etoiles(),
                    depot.forks(),
                    compterCommits(proprietaire, nom),
                    depot.dernierPush(),
                    depot.creation()
            );
        } catch (HttpClientErrorException.NotFound e) {
            return GithubDepotResponse.indisponible("Depot introuvable ou prive");
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode().value() == 403 || e.getStatusCode().value() == 429) {
                return GithubDepotResponse.indisponible("Limite de l'API GitHub atteinte, reessayez dans quelques minutes");
            }
            return GithubDepotResponse.indisponible("GitHub a refuse la demande");
        } catch (RestClientException e) {
            log.warn("Appel a GitHub impossible pour {}/{} : {}", proprietaire, nom, e.getMessage());
            return GithubDepotResponse.indisponible("GitHub ne repond pas pour le moment");
        }
    }

    /**
     * Astuce : on demande 1 commit par page. GitHub indique alors dans l'en-tete Link
     * le numero de la derniere page, qui est exactement le nombre de commits.
     */
    private long compterCommits(String proprietaire, String nom) {
        try {
            ResponseEntity<List<Object>> reponse = restClient.get()
                    .uri("/repos/{proprietaire}/{nom}/commits?per_page=1", proprietaire, nom)
                    .retrieve()
                    .toEntity(new ParameterizedTypeReference<List<Object>>() {
                    });

            String lien = reponse.getHeaders().getFirst(HttpHeaders.LINK);
            if (lien != null) {
                Matcher derniere = DERNIERE_PAGE.matcher(lien);
                if (derniere.find()) {
                    return Long.parseLong(derniere.group(1));
                }
            }
            // Pas de pagination : 0 ou 1 commit
            return reponse.getBody() == null ? 0 : reponse.getBody().size();
        } catch (HttpClientErrorException e) {
            return 0; // depot vide : GitHub repond 409
        }
    }

    /** Octets par langage -> pourcentages, les 5 principaux + "Autres". */
    private Map<String, Double> enPourcentages(Map<String, Long> octetsParLangage) {
        Map<String, Double> resultat = new LinkedHashMap<>();
        if (octetsParLangage == null || octetsParLangage.isEmpty()) {
            return resultat;
        }

        double total = octetsParLangage.values().stream().mapToLong(Long::longValue).sum();
        List<Map.Entry<String, Long>> tries = octetsParLangage.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder()))
                .toList();

        double autres = 0;
        for (int i = 0; i < tries.size(); i++) {
            double pourcentage = tries.get(i).getValue() * 100 / total;
            if (i < NOMBRE_LANGAGES) {
                resultat.put(tries.get(i).getKey(), arrondir(pourcentage));
            } else {
                autres += pourcentage;
            }
        }
        if (autres > 0) {
            resultat.put("Autres", arrondir(autres));
        }
        return resultat;
    }

    private double arrondir(double valeur) {
        return Math.round(valeur * 10) / 10.0;
    }
}