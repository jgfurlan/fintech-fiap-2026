package br.com.fiap.fintech.domain.model;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "T_FIN_USUARIO")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_usuario")
    @SequenceGenerator(name = "sq_usuario", sequenceName = "SQ_FIN_USUARIO", allocationSize = 1)
    @Column(name = "id_usuario")
    private Long id;

    @Column(name = "nm_usuario", nullable = false, length = 100)
    private String nome;

    @Column(name = "ds_email", nullable = false, unique = true, length = 120)
    private String email;

    @Column(name = "ds_senha", nullable = false, length = 100)
    private String senha;

    @Column(name = "nr_cpf", nullable = false, unique = true, length = 14)
    private String cpf;

    @Column(name = "nr_telefone", length = 20)
    private String telefone;

    @Column(name = "dt_cadastro", nullable = false)
    private LocalDate dataCadastro;

    protected Usuario() {
    }

    public Usuario(String nome, String email, String senha, String cpf, String telefone, LocalDate dataCadastro) {
        setNome(nome);
        setEmail(email);
        setSenha(senha);
        setCpf(cpf);
        setTelefone(telefone);
        setDataCadastro(dataCadastro);
    }

    @PrePersist
    void preencherDataCadastro() {
        if (this.dataCadastro == null) {
            this.dataCadastro = LocalDate.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }

    public String getCpf() {
        return cpf;
    }

    public void setCpf(String cpf) {
        this.cpf = cpf;
    }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public LocalDate getDataCadastro() {
        return dataCadastro;
    }

    public void setDataCadastro(LocalDate dataCadastro) {
        this.dataCadastro = dataCadastro;
    }
}
