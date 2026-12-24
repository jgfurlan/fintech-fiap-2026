package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.GastoDTO;
import br.com.fiap.fintech.dto.GastoEntradaDTO;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import br.com.fiap.fintech.domain.Calendario;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Todo método recebe o id da sessão, nunca um id de usuário vindo de fora. */
@Service
public class GastoService {

    private final TransacaoRepository repositorio;
    private final UsuarioRepository usuarios;
    private final CategoriaRepository categorias;
    private final Calendario calendario;

    public GastoService(TransacaoRepository repositorio, UsuarioRepository usuarios, CategoriaRepository categorias,
            Calendario calendario) {
        this.repositorio = repositorio;
        this.usuarios = usuarios;
        this.categorias = categorias;
        this.calendario = calendario;
    }

    @Transactional(readOnly = true)
    public List<GastoDTO> listar(Long usuarioId) {
        return repositorio.findByUsuarioIdAndTipoOrderByDataDescIdDesc(usuarioId, TipoTransacao.DESPESA).stream().map(GastoDTO::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public GastoDTO buscar(Long usuarioId, Long id) {
        return GastoDTO.fromEntity(doUsuario(usuarioId, id));
    }

    @Transactional
    public GastoDTO criar(Long usuarioId, GastoEntradaDTO dados) {
        Usuario usuario = usuarios.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        Lancamentos.exigirValorPositivo(dados.valor());
        Transacao gasto = new Transacao(Lancamentos.opcional(dados.descricao()), dados.valor(),
                dados.dataHora() != null ? dados.dataHora() : calendario.agora(), TipoTransacao.DESPESA, usuario,
                categoriaDeGasto(dados.categoriaId()));
        return GastoDTO.fromEntity(repositorio.save(gasto));
    }

    @Transactional
    public GastoDTO atualizar(Long usuarioId, Long id, GastoEntradaDTO dados) {
        Transacao item = doUsuario(usuarioId, id);
        Lancamentos.exigirValorPositivo(dados.valor());
        item.setCategoria(categoriaDeGasto(dados.categoriaId()));
        item.setDescricao(Lancamentos.opcional(dados.descricao()));
        item.setValor(dados.valor());
        if (dados.dataHora() != null) {
            item.setData(dados.dataHora());
        }
        return GastoDTO.fromEntity(repositorio.save(item));
    }

    @Transactional
    public void deletar(Long usuarioId, Long id) {
        repositorio.delete(doUsuario(usuarioId, id));
    }

    /** O registro de outro usuário responde igual a um que não existe: o 404 não confirma o id. */
    private Transacao doUsuario(Long usuarioId, Long id) {
        return repositorio.findByIdAndUsuarioIdAndTipo(id, usuarioId, TipoTransacao.DESPESA)
                .orElseThrow(() -> new ResourceNotFoundException("Gasto não encontrado"));
    }

    private Categoria categoriaDeGasto(Long id) {
        Categoria categoria = categorias.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + id));
        if (categoria.getTipo() == TipoCategoria.RECEITA) {
            throw new BusinessException("Escolha uma categoria de despesa");
        }
        return categoria;
    }
}
