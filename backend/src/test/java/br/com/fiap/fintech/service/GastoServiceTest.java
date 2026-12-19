package br.com.fiap.fintech.service;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.dto.GastoEntradaDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GastoServiceTest {

    @Mock
    private TransacaoRepository transacoes;
    @Mock
    private UsuarioRepository usuarios;
    @InjectMocks
    private GastoService service;

    @Test
    void valueThatRoundsToZeroIsRefused() {
        when(usuarios.findById(1L)).thenReturn(Optional.of(Dados.usuario()));
        GastoEntradaDTO dto = new GastoEntradaDTO(2L, "Troco", new BigDecimal("0.005"), null);

        assertThatThrownBy(() -> service.criar(1L, dto)).isInstanceOf(BusinessException.class);
        verify(transacoes, never()).save(any());
    }
}
