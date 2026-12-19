package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.PainelDTO;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.PainelService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me/painel")
public class PainelController {

    private final PainelService servico;

    public PainelController(PainelService servico) {
        this.servico = servico;
    }

    @GetMapping
    public PainelDTO doMes(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId) {
        return servico.doMes(usuarioId);
    }
}
