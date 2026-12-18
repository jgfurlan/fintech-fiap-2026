package br.com.fiap.fintech.service;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.dto.LoginRequestDTO;
import br.com.fiap.fintech.dto.UsuarioCreateDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Intenção: e-mail e CPF únicos, e login só com a senha certa.
@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarios;
    @InjectMocks
    private UsuarioService service;

    private final UsuarioCreateDTO rafael = new UsuarioCreateDTO("Rafael Lima",
            "rafael.lima@example.org", "senha2026", "555.666.777-88", null);

    @Test
    void duplicateEmailIsRefused() {
        when(usuarios.existsByEmail("rafael.lima@example.org")).thenReturn(true);

        assertThatThrownBy(() -> service.criar(rafael)).isInstanceOf(BusinessException.class);
        verify(usuarios, never()).save(any());
    }

    @Test
    void duplicateCpfIsRefused() {
        when(usuarios.existsByCpf("555.666.777-88")).thenReturn(true);

        assertThatThrownBy(() -> service.criar(rafael)).isInstanceOf(BusinessException.class);
        verify(usuarios, never()).save(any());
    }

    @Test
    void wrongPasswordIsRefused() {
        when(usuarios.findByEmail("marina.souza@example.org")).thenReturn(Optional.of(Dados.usuario()));

        assertThatThrownBy(() -> service.autenticar(
                new LoginRequestDTO("marina.souza@example.org", "outra2026")))
                .isInstanceOf(BusinessException.class);
    }
}
