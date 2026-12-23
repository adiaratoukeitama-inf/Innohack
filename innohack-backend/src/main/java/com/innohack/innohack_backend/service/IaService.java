package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.ia.MessageIa;
import com.innohack.innohack_backend.dto.ia.ReponseGroq;
import com.innohack.innohack_backend.dto.ia.RequeteGroq;
import com.innohack.innohack_backend.exception.ServiceIndisponibleException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;

/** Seul point de contact avec le modele d'IA. Les autres services ne connaissent pas Groq. */
@Service
public class IaService {

    private static final Logger log = LoggerFactory.getLogger(IaService.class);

    private final RestClient restClient;
    private final String modele;
    private final boolean configure;

    public IaService(@Value("${app.ia.url}") String url,
                     @Value("${app.ia.cle:}") String cle,
                     @Value("${app.ia.modele}") String modele) {
        this.modele = modele;
        this.configure = !cle.isBlank();
        this.restClient = RestClient.builder()
                .baseUrl(url)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + cle)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    /**
     * Envoie une conversation au modele et renvoie sa reponse.
     * temperature : 0 = tres previsible, 1 = plus creatif.
     */
    public String completer(List<MessageIa> messages, double temperature, int maxTokens) {
        if (!configure) {
            throw new ServiceIndisponibleException("L'assistant IA n'est pas configure (cle Groq manquante)");
        }
        try {
            ReponseGroq reponse = restClient.post()
                    .uri("/chat/completions")
                    .body(new RequeteGroq(modele, messages, temperature, maxTokens))
                    .retrieve()
                    .body(ReponseGroq.class);

            String texte = reponse == null ? null : reponse.texte();
            if (texte == null || texte.isBlank()) {
                throw new ServiceIndisponibleException("L'assistant n'a pas pu formuler de reponse, reessayez");
            }
            return texte.trim();
        } catch (HttpClientErrorException.TooManyRequests e) {
            throw new ServiceIndisponibleException("L'assistant est tres sollicite, reessayez dans une minute");
        } catch (RestClientException e) {
            log.warn("Appel a l'IA impossible : {}", e.getMessage());
            throw new ServiceIndisponibleException("L'assistant IA est momentanement indisponible");
        }
    }
}