package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.dto.CategoriaCreateDTO;
import br.com.fiap.fintech.dto.CategoriaDTO;
import br.com.fiap.fintech.service.CategoriaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public ResponseEntity<List<CategoriaDTO>> listarTodas() {
        List<CategoriaDTO> lista = categoriaService.listarTodas();
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoriaDTO> buscarPorId(@PathVariable Long id) {
        CategoriaDTO categoria = categoriaService.buscarPorId(id);
        return ResponseEntity.status(HttpStatus.OK).body(categoria);
    }

    @GetMapping("/tipo/{tipo}")
    public ResponseEntity<List<CategoriaDTO>> listarPorTipo(@PathVariable TipoCategoria tipo) {
        List<CategoriaDTO> lista = categoriaService.listarPorTipo(tipo);
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @PostMapping
    public ResponseEntity<CategoriaDTO> criar(@Valid @RequestBody CategoriaCreateDTO dto) {
        CategoriaDTO criada = categoriaService.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoriaDTO> atualizar(@PathVariable Long id, @Valid @RequestBody CategoriaCreateDTO dto) {
        CategoriaDTO atualizada = categoriaService.atualizar(id, dto);
        return ResponseEntity.status(HttpStatus.OK).body(atualizada);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        categoriaService.deletar(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
