package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Objetivo;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.ObjetivoDTO;
import br.com.fiap.fintech.dto.ObjetivoEntradaDTO;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.ObjetivoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Todo método recebe o id da sessão, nunca um id de usuário vindo de fora. */
@Service
public class ObjetivoService {

    private final ObjetivoRepository repositorio;
    private final UsuarioRepository usuarios;

    public ObjetivoService(ObjetivoRepository repositorio, UsuarioRepository usuarios) {
        this.repositorio = repositorio;
        this.usuarios = usuarios;
    }

    @Transactional(readOnly = true)
    public List<ObjetivoDTO> listar(Long usuarioId) {
        return repositorio.findByUsuarioIdOrderByDataAlvoAscIdAsc(usuarioId).stream().map(ObjetivoDTO::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public ObjetivoDTO buscar(Long usuarioId, Long id) {
        return ObjetivoDTO.fromEntity(doUsuario(usuarioId, id));
    }

    @Transactional
    public ObjetivoDTO criar(Long usuarioId, ObjetivoEntradaDTO dados) {
        Usuario usuario = usuarios.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        return salvar(new Objetivo(usuario), dados);
    }

    @Transactional
    public ObjetivoDTO atualizar(Long usuarioId, Long id, ObjetivoEntradaDTO dados) {
        Objetivo item = doUsuario(usuarioId, id);
        return salvar(item, dados);
    }

    @Transactional
    public void deletar(Long usuarioId, Long id) {
        repositorio.delete(doUsuario(usuarioId, id));
    }

    /** O registro de outro usuário responde igual a um que não existe: o 404 não confirma o id. */
    private Objetivo doUsuario(Long usuarioId, Long id) {
        return repositorio.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Objetivo não encontrado"));
    }

    private ObjetivoDTO salvar(Objetivo objetivo, ObjetivoEntradaDTO dados) {
        Lancamentos.exigirValorPositivo(dados.valorNecessario());
        objetivo.setNome(dados.nome().strip());
        objetivo.setDescricao(Lancamentos.opcional(dados.descricao()));
        objetivo.setValorNecessario(dados.valorNecessario());
        objetivo.setDataAlvo(dados.dataAlvo());
        return ObjetivoDTO.fromEntity(repositorio.save(objetivo));
    }
}
