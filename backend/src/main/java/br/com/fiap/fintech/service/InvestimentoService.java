package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Investimento;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.InvestimentoDTO;
import br.com.fiap.fintech.dto.InvestimentoEntradaDTO;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.InvestimentoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Todo método recebe o id da sessão, nunca um id de usuário vindo de fora. */
@Service
public class InvestimentoService {

    private final InvestimentoRepository repositorio;
    private final UsuarioRepository usuarios;

    public InvestimentoService(InvestimentoRepository repositorio, UsuarioRepository usuarios) {
        this.repositorio = repositorio;
        this.usuarios = usuarios;
    }

    @Transactional(readOnly = true)
    public List<InvestimentoDTO> listar(Long usuarioId) {
        return repositorio.findByUsuarioIdOrderByDataDescIdDesc(usuarioId).stream().map(InvestimentoDTO::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public InvestimentoDTO buscar(Long usuarioId, Long id) {
        return InvestimentoDTO.fromEntity(doUsuario(usuarioId, id));
    }

    @Transactional
    public InvestimentoDTO criar(Long usuarioId, InvestimentoEntradaDTO dados) {
        Usuario usuario = usuarios.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        return salvar(new Investimento(usuario), dados);
    }

    @Transactional
    public InvestimentoDTO atualizar(Long usuarioId, Long id, InvestimentoEntradaDTO dados) {
        Investimento item = doUsuario(usuarioId, id);
        return salvar(item, dados);
    }

    @Transactional
    public void deletar(Long usuarioId, Long id) {
        repositorio.delete(doUsuario(usuarioId, id));
    }

    /** O registro de outro usuário responde igual a um que não existe: o 404 não confirma o id. */
    private Investimento doUsuario(Long usuarioId, Long id) {
        return repositorio.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Investimento não encontrado"));
    }

    private InvestimentoDTO salvar(Investimento investimento, InvestimentoEntradaDTO dados) {
        Lancamentos.exigirValorPositivo(dados.valor());
        investimento.setTipo(dados.tipo());
        investimento.setNome(dados.nome().strip());
        investimento.setInstituicao(dados.instituicao().strip());
        investimento.setValor(dados.valor());
        investimento.setData(dados.data());
        investimento.setVencimento(dados.vencimento());
        return InvestimentoDTO.fromEntity(repositorio.save(investimento));
    }
}
