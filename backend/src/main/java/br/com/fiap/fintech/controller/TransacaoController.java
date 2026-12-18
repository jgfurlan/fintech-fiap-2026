package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.DashboardSummaryDTO;
import br.com.fiap.fintech.dto.TransacaoCreateDTO;
import br.com.fiap.fintech.dto.TransacaoDTO;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.TransacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Só as transações do usuário da sessão; o id dele vem do interceptor, nunca da URL nem do corpo. */
@RestController
@RequestMapping("/api/me")
public class TransacaoController {

    private final TransacaoService transacaoService;

    public TransacaoController(TransacaoService transacaoService) {
        this.transacaoService = transacaoService;
    }

    @GetMapping("/transacoes")
    public List<TransacaoDTO> listar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId) {
        return transacaoService.listar(usuarioId);
    }

    @GetMapping("/transacoes/{id}")
    public TransacaoDTO buscar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId, @PathVariable Long id) {
        return transacaoService.buscar(usuarioId, id);
    }

    @GetMapping("/resumo")
    public DashboardSummaryDTO resumo(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId) {
        return transacaoService.obterResumo(usuarioId);
    }

    @PostMapping("/transacoes")
    public ResponseEntity<TransacaoDTO> criar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @Valid @RequestBody TransacaoCreateDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transacaoService.criar(usuarioId, dto));
    }

    @PutMapping("/transacoes/{id}")
    public TransacaoDTO atualizar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId, @PathVariable Long id,
            @Valid @RequestBody TransacaoCreateDTO dto) {
        return transacaoService.atualizar(usuarioId, id, dto);
    }

    @DeleteMapping("/transacoes/{id}")
    public ResponseEntity<Void> deletar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @PathVariable Long id) {
        transacaoService.deletar(usuarioId, id);
        return ResponseEntity.noContent().build();
    }
}
