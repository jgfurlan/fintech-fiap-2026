package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.dto.CategoriaCreateDTO;
import br.com.fiap.fintech.dto.CategoriaDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.CategoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    @Transactional(readOnly = true)
    public List<CategoriaDTO> listarTodas() {
        return categoriaRepository.findAll().stream()
                .map(CategoriaDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CategoriaDTO> listarPorTipo(TipoCategoria tipo) {
        return categoriaRepository.findByTipo(tipo).stream()
                .map(CategoriaDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CategoriaDTO buscarPorId(Long id) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + id));
        return CategoriaDTO.fromEntity(categoria);
    }

    @Transactional
    public CategoriaDTO criar(CategoriaCreateDTO dto) {
        if (categoriaRepository.existsByNomeIgnoreCase(dto.getNome())) {
            throw new BusinessException("Já existe uma categoria cadastrada com o nome: " + dto.getNome());
        }

        Categoria categoria = Categoria.builder()
                .nome(dto.getNome())
                .descricao(dto.getDescricao())
                .icone(dto.getIcone() != null ? dto.getIcone() : "tag")
                .limiteMensal(dto.getLimiteMensal())
                .tipo(dto.getTipo())
                .build();

        Categoria salva = categoriaRepository.save(categoria);
        return CategoriaDTO.fromEntity(salva);
    }

    @Transactional
    public CategoriaDTO atualizar(Long id, CategoriaCreateDTO dto) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + id));

        if (!categoria.getNome().equalsIgnoreCase(dto.getNome()) && categoriaRepository.existsByNomeIgnoreCase(dto.getNome())) {
            throw new BusinessException("Já existe outra categoria com o nome: " + dto.getNome());
        }

        categoria.setNome(dto.getNome());
        categoria.setDescricao(dto.getDescricao());
        if (dto.getIcone() != null) {
            categoria.setIcone(dto.getIcone());
        }
        categoria.setLimiteMensal(dto.getLimiteMensal());
        categoria.setTipo(dto.getTipo());

        Categoria atualizada = categoriaRepository.save(categoria);
        return CategoriaDTO.fromEntity(atualizada);
    }

    @Transactional
    public void deletar(Long id) {
        if (!categoriaRepository.existsById(id)) {
            throw new ResourceNotFoundException("Categoria não encontrada com ID: " + id);
        }
        categoriaRepository.deleteById(id);
    }
}
