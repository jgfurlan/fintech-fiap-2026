package br.com.fiap.fintech.config;

import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;

/** Carrega os dados sintéticos de db/seed num banco sem usuários nem categorias, só no perfil dev. */
@Component
@Profile("dev")
public class DatabaseSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final DataSource dataSource;

    public DatabaseSeeder(UsuarioRepository usuarioRepository, CategoriaRepository categoriaRepository,
            DataSource dataSource) {
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
        this.dataSource = dataSource;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Categorias sobrevivem à exclusão dos usuários, e o script as inseriria de novo.
        if (usuarioRepository.count() > 0 || categoriaRepository.count() > 0) {
            return;
        }
        ResourceDatabasePopulator seeds = new ResourceDatabasePopulator(
                new ClassPathResource("db/seed/dados-sinteticos.sql"));
        seeds.setSqlScriptEncoding("UTF-8");
        seeds.execute(dataSource);
        log.info("Dados sintéticos carregados.");
    }
}
