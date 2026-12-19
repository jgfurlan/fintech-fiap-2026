package br.com.fiap.fintech.config;

import br.com.fiap.fintech.security.AutenticacaoInterceptor;
import br.com.fiap.fintech.security.DefesaCsrfInterceptor;
import br.com.fiap.fintech.security.RespostaDeErro;
import br.com.fiap.fintech.security.SessaoAtual;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Set;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    // O cadastro, o login e os dois passos de relembrar senha são as únicas rotas sem sessão.
    private static final String[] ROTAS_PUBLICAS = {
            "/api/auth/cadastro", "/api/auth/login", "/api/auth/senha/relembrar", "/api/auth/senha/redefinir"};

    private final String origemDoFront;
    private final SessaoAtual sessao;
    private final RespostaDeErro erro;

    public WebConfig(@Value("${fintech.origem-do-front}") String origemDoFront, SessaoAtual sessao,
            RespostaDeErro erro) {
        this.origemDoFront = origemDoFront;
        this.sessao = sessao;
        this.erro = erro;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(origemDoFront)
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("Content-Type", "Accept")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new DefesaCsrfInterceptor(Set.of(origemDoFront), erro)).addPathPatterns("/api/**");
        registry.addInterceptor(new AutenticacaoInterceptor(sessao, erro))
                .addPathPatterns("/api/**")
                .excludePathPatterns(ROTAS_PUBLICAS);
    }
}
