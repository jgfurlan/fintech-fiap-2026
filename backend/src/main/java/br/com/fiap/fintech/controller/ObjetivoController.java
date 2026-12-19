package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.ObjetivoDTO;
import br.com.fiap.fintech.dto.ObjetivoEntradaDTO;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.ObjetivoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Só o que é do usuário da sessão; o id dele vem do interceptor, nunca da URL nem do corpo. */
@RestController
@RequestMapping("/api/me/objetivos")
public class ObjetivoController {

    private final ObjetivoService servico;

    public ObjetivoController(ObjetivoService servico) {
        this.servico = servico;
    }

    @GetMapping
    public List<ObjetivoDTO> listar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId) {
        return servico.listar(usuarioId);
    }

    @GetMapping("/{id}")
    public ObjetivoDTO buscar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId, @PathVariable Long id) {
        return servico.buscar(usuarioId, id);
    }

    @PostMapping
    public ResponseEntity<ObjetivoDTO> criar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @Valid @RequestBody ObjetivoEntradaDTO dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servico.criar(usuarioId, dados));
    }

    @PutMapping("/{id}")
    public ObjetivoDTO atualizar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId, @PathVariable Long id,
            @Valid @RequestBody ObjetivoEntradaDTO dados) {
        return servico.atualizar(usuarioId, id, dados);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @PathVariable Long id) {
        servico.deletar(usuarioId, id);
        return ResponseEntity.noContent().build();
    }
}
