package br.com.fiap.fintech.config;

import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import javax.sql.DataSource;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DatabaseSeederTest {

    @Mock
    private UsuarioRepository usuarios;
    @Mock
    private CategoriaRepository categorias;
    @Mock
    private DataSource banco;
    @InjectMocks
    private DatabaseSeeder seeder;

    @Test
    void categoriesLeftBehindAreNotSeededAgain() {
        when(categorias.count()).thenReturn(5L);

        seeder.run();

        verifyNoInteractions(banco);
    }
}
