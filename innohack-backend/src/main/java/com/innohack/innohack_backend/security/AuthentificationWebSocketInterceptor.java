package com.innohack.innohack_backend.security;

import com.innohack.innohack_backend.service.MessageJuryService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class AuthentificationWebSocketInterceptor implements ChannelInterceptor {

    private static final String PREFIXE = "Bearer ";
    // Les salons autorises : /topic/hackathons/{id}/messages
    private static final Pattern SALON = Pattern.compile("^/topic/hackathons/(\\d+)/messages$");

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final MessageJuryService messageJuryService;

    public AuthentificationWebSocketInterceptor(JwtService jwtService,
                                                CustomUserDetailsService userDetailsService,
                                                MessageJuryService messageJuryService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.messageJuryService = messageJuryService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }

        // 1. Connexion : on verifie le jeton JWT et on identifie l'utilisateur
        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String entete = accessor.getFirstNativeHeader("Authorization");
            if (entete == null || !entete.startsWith(PREFIXE)) {
                throw new AccessDeniedException("Jeton manquant");
            }
            String token = entete.substring(PREFIXE.length());
            if (!jwtService.estValide(token)) {
                throw new AccessDeniedException("Jeton invalide ou expire");
            }

            UserDetails utilisateur = userDetailsService.loadUserByUsername(jwtService.extraireEmail(token));
            if (!utilisateur.isEnabled()) {
                throw new AccessDeniedException("Compte desactive");
            }
            accessor.setUser(new UsernamePasswordAuthenticationToken(
                    utilisateur, null, utilisateur.getAuthorities()));
        }

        // 2. Abonnement : seulement au salon d'un jury dont on fait partie
        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            Principal utilisateur = accessor.getUser();
            String destination = accessor.getDestination() == null ? "" : accessor.getDestination();
            Matcher salon = SALON.matcher(destination);

            if (utilisateur == null || !salon.matches()) {
                throw new AccessDeniedException("Abonnement refuse");
            }
            messageJuryService.verifierAcces(utilisateur.getName(), Long.valueOf(salon.group(1)));
        }

        return message;
    }
}