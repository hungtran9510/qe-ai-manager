package com.codex.agentmanager.api.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Objects;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class ApiTokenFilter extends OncePerRequestFilter {

    private static final String HEADER_NAME = "X-API-KEY";
    private final String apiKey;

    public ApiTokenFilter(String apiKey) {
        this.apiKey = apiKey;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = resolveHeader(request);
        if (Objects.equals(header, apiKey)) {
            Authentication authentication = new ApiKeyAuthentication(header);
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }
        filterChain.doFilter(request, response);
    }

    private String resolveHeader(HttpServletRequest request) {
        String header = request.getHeader(HEADER_NAME);
        if (header == null) {
            header = request.getHeader(HttpHeaders.AUTHORIZATION);
            if (header != null && header.startsWith("ApiKey ")) {
                header = header.substring("ApiKey ".length());
            }
        }
        return header;
    }

    private static class ApiKeyAuthentication extends AbstractAuthenticationToken {

        private final String token;

        ApiKeyAuthentication(String token) {
            super(AuthorityUtils.createAuthorityList("ROLE_USER"));
            this.token = token;
            setAuthenticated(true);
        }

        @Override
        public Object getCredentials() {
            return token;
        }

        @Override
        public Object getPrincipal() {
            return "api-key-user";
        }
    }
}
