package com.innohack.innohack_backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String expediteur;

    public EmailService(ObjectProvider<JavaMailSender> mailSender,
                        @Value("${app.mail.expediteur:InnoHack <noreply@innohack.ma>}") String expediteur) {
        this.mailSender = mailSender;
        this.expediteur = expediteur;
    }

    /**
     * Envoie un email texte. Renvoie true s'il est parti.
     * Une panne d'email ne doit jamais bloquer l'action en cours : on la signale, c'est tout.
     */
    public boolean envoyer(String destinataire, String sujet, String texte) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.warn("Envoi d'email non configure : message pour {} non envoye", destinataire);
            return false;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(expediteur);
            message.setTo(destinataire);
            message.setSubject(sujet);
            message.setText(texte);
            sender.send(message);
            return true;
        } catch (MailException e) {
            log.error("Echec de l'envoi de l'email a {} : {}", destinataire, e.getMessage());
            return false;
        }
    }
}