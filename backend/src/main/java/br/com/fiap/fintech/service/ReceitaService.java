package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.ReceitaDTO;
import br.com.fiap.fintech.dto.ReceitaEntradaDTO;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import br.com.fiap.fintech.domain.Calendario;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/** Todo método recebe o id da sessão, nunca um id de usuário vindo de fora. */
@Service
public class ReceitaService {

    private final TransacaoRepository repositorio;
    private final UsuarioRepository usuarios;
    private final Calendario calendario;

    public ReceitaService(TransacaoRepository repositorio, UsuarioRepository usuarios, Calendario calendario) {
        this.repositorio = repositorio;
        this.usuarios = usuarios;
        this.calendario = calendario;
    }

    @Transactional(readOnly = true)
    public List<ReceitaDTO> listar(Long usuarioId) {
        return repositorio.findByUsuarioIdAndTipoOrderByDataDescIdDesc(usuarioId, TipoTransacao.RECEITA).stream().map(ReceitaDTO::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public ReceitaDTO buscar(Long usuarioId, Long id) {
        return ReceitaDTO.fromEntity(doUsuario(usuarioId, id));
    }

    @Transactional
    public ReceitaDTO criar(Long usuarioId, ReceitaEntradaDTO dados) {
        Usuario usuario = usuarios.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        Lancamentos.exigirValorPositivo(dados.valor());
        LocalDate data = dados.data() != null ? dados.data() : calendario.hoje();
        Transacao receita = new Transacao(dados.descricao().strip(), dados.valor(), data.atStartOfDay(),
                TipoTransacao.RECEITA, usuario, null);
        return ReceitaDTO.fromEntity(repositorio.save(receita));
    }

    @Transactional
    public ReceitaDTO atualizar(Long usuarioId, Long id, ReceitaEntradaDTO dados) {
        Transacao item = doUsuario(usuarioId, id);
        Lancamentos.exigirValorPositivo(dados.valor());
        item.setDescricao(dados.descricao().strip());
        item.setValor(dados.valor());
        if (dados.data() != null) {
            item.setData(dados.data().atStartOfDay());
        }
        return ReceitaDTO.fromEntity(repositorio.save(item));
    }

    @Transactional
    public void deletar(Long usuarioId, Long id) {
        repositorio.delete(doUsuario(usuarioId, id));
    }

    /** O registro de outro usuário responde igual a um que não existe: o 404 não confirma o id. */
    private Transacao doUsuario(Long usuarioId, Long id) {
        return repositorio.findByIdAndUsuarioIdAndTipo(id, usuarioId, TipoTransacao.RECEITA)
                .orElseThrow(() -> new ResourceNotFoundException("Receita não encontrada"));
    }
}
