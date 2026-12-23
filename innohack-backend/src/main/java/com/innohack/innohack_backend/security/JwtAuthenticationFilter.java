package com.innohack.innohack_backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String PREFIXE = "Bearer ";

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public JwtAuthenticationFilter(JwtService jwtService, CustomUserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String entete = request.getHeader("Authorization");

        // Pas de jeton : on laisse passer, les regles de SecurityConfig decideront
        if (entete == null || !entete.startsWith(PREFIXE)) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = entete.substring(PREFIXE.length());

        if (jwtService.estValide(token)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                String email = jwtService.extraireEmail(token);
                UserDetails utilisateur = userDetailsService.loadUserByUsername(email);

                // compte desactive (juge pas encore valide) : on ne le connecte pas
                if (utilisateur.isEnabled()) {
                    UsernamePasswordAuthenticationToken authentification =
                            new UsernamePasswordAuthenticationToken(
                                    utilisateur, null, utilisateur.getAuthorities());
                    authentification.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentification);
                }
            } catch (UsernameNotFoundException e) {
                // le compte a ete supprime depuis la creation du jeton : on ne connecte personne
            }
        }

        filterChain.doFilter(request, response);
    }
}