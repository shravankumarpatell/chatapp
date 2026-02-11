package com.substring.chat.config;

import com.substring.chat.entities.User;
import com.substring.chat.repositories.UserRepository;
import com.substring.chat.security.JwtHelper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Set;

@Component
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final Logger logger = LoggerFactory.getLogger(this.getClass());

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtHelper jwtHelper;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        logger.info("OAuth2 authentication successful");

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String registrationId = "unknown";
        if (authentication instanceof OAuth2AuthenticationToken token) {
            registrationId = token.getAuthorizedClientRegistrationId();
        }

        logger.info("Registration ID: {}", registrationId);
        logger.info("OAuth2 user attributes: {}", oAuth2User.getAttributes());

        String email;
        String name;
        String picture;
        String providerId;

        switch (registrationId) {
            case "google" -> {
                email = oAuth2User.getAttributes().getOrDefault("email", "").toString();
                name = oAuth2User.getAttributes().getOrDefault("name", "").toString();
                picture = oAuth2User.getAttributes().getOrDefault("picture", "").toString();
                providerId = oAuth2User.getAttributes().getOrDefault("sub", "").toString();
            }
            default -> {
                throw new RuntimeException("Unsupported OAuth2 provider: " + registrationId);
            }
        }

        // Find or create user by email
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = User.builder()
                    .email(email)
                    .name(name)
                    .profileFullUrl(picture)
                    .provider("GOOGLE")
                    .providerId(providerId)
                    .enabled(true)
                    .emailVerified(true)
                    .roles(Set.of(AppConstants.ROLE_USER))
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            return userRepository.save(newUser);
        });

        // Generate JWT token
        String jwtToken = jwtHelper.generateToken(user.getEmail());

        // Redirect to frontend with token
        String redirectUrl = AppConstants.FRONTEND_URL + "/oauth/success?token=" +
                URLEncoder.encode(jwtToken, StandardCharsets.UTF_8) +
                "&name=" + URLEncoder.encode(user.getName(), StandardCharsets.UTF_8) +
                "&email=" + URLEncoder.encode(user.getEmail(), StandardCharsets.UTF_8) +
                "&id=" + URLEncoder.encode(user.getId(), StandardCharsets.UTF_8);

        if (user.getProfileFullUrl() != null) {
            redirectUrl += "&profileFullUrl=" + URLEncoder.encode(user.getProfileFullUrl(), StandardCharsets.UTF_8);
        }

        response.sendRedirect(redirectUrl);
    }
}
