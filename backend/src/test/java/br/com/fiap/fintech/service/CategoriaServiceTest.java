package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.dto.CategoriaCreateDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.repository.CategoriaRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Intenção: regras de categoria (nome único, ícone padrão).
@ExtendWith(MockitoExtension.class)
class CategoriaServiceTest {

    @Mock
    private CategoriaRepository categorias;
    @InjectMocks
    private CategoriaService service;

    private final CategoriaCreateDTO educacao =
            new CategoriaCreateDTO("Educação", null, null, null, TipoCategoria.DESPESA);

    @Test
    void duplicateNameIsRefused() {
        when(categorias.existsByNomeIgnoreCase("Educação")).thenReturn(true);

        assertThatThrownBy(() -> service.criar(educacao)).isInstanceOf(BusinessException.class);
        verify(categorias, never()).save(any());
    }

    @Test
    void missingIconFallsBackToTag() {
        when(categorias.save(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));

        assertThat(service.criar(educacao).icone()).isEqualTo("tag");
    }
}
