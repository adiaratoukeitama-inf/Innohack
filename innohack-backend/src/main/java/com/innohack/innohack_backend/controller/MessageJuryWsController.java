package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.juge.MessageJuryRequest;
import com.innohack.innohack_backend.dto.juge.MessageJuryResponse;
import com.innohack.innohack_backend.service.MessageJuryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class MessageJuryWsController {

    private static final Logger log = LoggerFactory.getLogger(MessageJuryWsController.class);

    private final MessageJuryService messageJuryService;
    private final SimpMessagingTemplate messagingTemplate;

    public MessageJuryWsController(MessageJuryService messageJuryService,
                                   SimpMessagingTemplate messagingTemplate) {
        this.messageJuryService = messageJuryService;
        this.messagingTemplate = messagingTemplate;
    }

    /** Recoit un message envoye sur /app/hackathons/{id}/messages et le diffuse au salon. */
    @MessageMapping("/hackathons/{hackathonId}/messages")
    public void envoyer(@DestinationVariable Long hackathonId,
                        @Payload MessageJuryRequest requete,
                        Principal utilisateur) {
        MessageJuryResponse message = messageJuryService.envoyer(
                utilisateur.getName(), hackathonId, requete.contenu());

        messagingTemplate.convertAndSend("/topic/hackathons/" + hackathonId + "/messages", message);
    }

    @MessageExceptionHandler
    public void erreur(Exception e) {
        log.warn("Message de jury refuse : {}", e.getMessage());
    }
}