package com.innohack.innohack_backend.config;

import com.innohack.innohack_backend.security.AuthentificationWebSocketInterceptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final AuthentificationWebSocketInterceptor interceptor;
    private final String origineFrontend;

    public WebSocketConfig(AuthentificationWebSocketInterceptor interceptor,
                           @Value("${app.cors.allowed-origin}") String origineFrontend) {
        this.interceptor = interceptor;
        this.origineFrontend = origineFrontend;
    }

    /** L'adresse ou le navigateur ouvre la connexion : ws://localhost:8080/ws */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws").setAllowedOrigins(origineFrontend);
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Les salons auxquels on s'abonne commencent par /topic
        registry.enableSimpleBroker("/topic");
        // Les messages envoyes par le navigateur commencent par /app
        registry.setApplicationDestinationPrefixes("/app");
    }

    /** Chaque message entrant passe par notre intercepteur de securite. */
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(interceptor);
    }
}