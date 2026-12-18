package br.com.fiap.fintech.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import jakarta.servlet.ServletContext;
import jakarta.servlet.SessionCookieConfig;
import org.springframework.boot.web.servlet.ServletContextInitializer;

import java.net.URI;
import java.time.Clock;

@Configuration
public class SessaoConfig {

    @Bean
    Clock relogio() {
        return Clock.systemUTC();
    }

    /**
     * O cookie de sessão é HttpOnly e SameSite=Lax sempre, e Secure quando o front não está em
     * localhost (em HTTP puro o navegador só aceita o cookie Secure de localhost).
     * Roda depois da configuração de server.servlet.session.cookie.*, então esta regra vale.
     */
    @Bean
    ServletContextInitializer cookieDeSessao(@Value("${fintech.origem-do-front}") String origemDoFront) {
        return (ServletContext contexto) -> {
            SessionCookieConfig cookie = contexto.getSessionCookieConfig();
            cookie.setName("FINTECH_SESSAO");
            cookie.setHttpOnly(true);
            cookie.setSecure(!ehLocalhost(origemDoFront));
            cookie.setAttribute("SameSite", "Lax");
            cookie.setPath("/");
        };
    }

    static boolean ehLocalhost(String origem) {
        String host = URI.create(origem).getHost();
        return "localhost".equals(host) || "127.0.0.1".equals(host) || "[::1]".equals(host);
    }
}
