package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.dto.ia.AssistantRequest;
import com.innohack.innohack_backend.dto.ia.AssistantResponse;
import com.innohack.innohack_backend.dto.ia.MessageIa;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AssistantService {

    private static final String CONSIGNES = """
            Tu es InnoBot, l'assistant de la plateforme InnoHack, qui organise les hackathons de l'universite.
            Tu reponds en francais, de facon chaleureuse, claire et courte (5 phrases maximum, ou une petite liste).
            Tu reponds UNIQUEMENT a partir des informations ci-dessous. Si l'information n'y est pas,
            dis honnetement que tu ne sais pas et propose de consulter la page Hackathons ou l'administration.
            N'invente jamais de date, de montant, de hackathon ou de regle.
            Quand tu parles d'un hackathon, tu peux donner son lien (par exemple /hackathons/3).
            Si la question n'a rien a voir avec les hackathons ou la plateforme, reponds poliment que tu es la
            pour aider sur InnoHack.

            """;

    private final IaService iaService;
    private final ContexteIaService contexteIaService;

    public AssistantService(IaService iaService, ContexteIaService contexteIaService) {
        this.iaService = iaService;
        this.contexteIaService = contexteIaService;
    }

    /** email : la personne connectee, ou null pour un visiteur. */
    public AssistantResponse repondre(String email, AssistantRequest requete) {
        // 1. On recupere le contexte dans la base (transaction courte)
        String contexte = contexteIaService.construire(email);

        // 2. On construit la conversation : consignes + contexte, historique, question
        List<MessageIa> messages = new ArrayList<>();
        messages.add(MessageIa.systeme(CONSIGNES + contexte));

        if (requete.historique() != null) {
            for (AssistantRequest.Echange echange : requete.historique()) {
                messages.add("assistant".equals(echange.role())
                        ? MessageIa.assistant(echange.contenu())
                        : MessageIa.utilisateur(echange.contenu()));
            }
        }
        messages.add(MessageIa.utilisateur(requete.question().trim()));

        // 3. On interroge le modele, hors transaction
        return new AssistantResponse(iaService.completer(messages, 0.2, 600));
    }
}