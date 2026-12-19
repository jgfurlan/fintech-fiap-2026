package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.ReceitaDTO;
import br.com.fiap.fintech.dto.ReceitaEntradaDTO;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.ReceitaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Só o que é do usuário da sessão; o id dele vem do interceptor, nunca da URL nem do corpo. */
@RestController
@RequestMapping("/api/me/receitas")
public class ReceitaController {

    private final ReceitaService servico;

    public ReceitaController(ReceitaService servico) {
        this.servico = servico;
    }

    @GetMapping
    public List<ReceitaDTO> listar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId) {
        return servico.listar(usuarioId);
    }

    @GetMapping("/{id}")
    public ReceitaDTO buscar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId, @PathVariable Long id) {
        return servico.buscar(usuarioId, id);
    }

    @PostMapping
    public ResponseEntity<ReceitaDTO> criar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @Valid @RequestBody ReceitaEntradaDTO dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servico.criar(usuarioId, dados));
    }

    @PutMapping("/{id}")
    public ReceitaDTO atualizar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId, @PathVariable Long id,
            @Valid @RequestBody ReceitaEntradaDTO dados) {
        return servico.atualizar(usuarioId, id, dados);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @PathVariable Long id) {
        servico.deletar(usuarioId, id);
        return ResponseEntity.noContent().build();
    }
}
