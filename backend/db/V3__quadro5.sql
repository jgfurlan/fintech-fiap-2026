-- Requisitos do Quadro 5: perfil completo, receitas e gastos (com hora), investimentos e objetivos.
-- Rodar uma vez, depois do V1 e do V2. Nenhuma tabela é apagada e os lançamentos são mantidos.

-- CPF e telefone deixam de existir: o app não os pede nem os lê (LGPD art. 6, III). O valor que
-- houvesse neles é apagado junto com a coluna.
ALTER TABLE T_FIN_USUARIO DROP (nr_cpf, nr_telefone);
ALTER TABLE T_FIN_USUARIO ADD (dt_nascimento DATE);
ALTER TABLE T_FIN_USUARIO ADD (ds_genero VARCHAR2(20 CHAR)
    CONSTRAINT CK_FIN_USUARIO_GENERO CHECK (ds_genero IN ('FEMININO', 'MASCULINO', 'OUTRO', 'NAO_INFORMADO')));

-- T_FIN_TRANSACAO guarda receitas e gastos. O gasto tem data e hora; a receita fica à meia-noite.
ALTER TABLE T_FIN_TRANSACAO MODIFY (dt_transacao TIMESTAMP(0));
-- A descrição do gasto é opcional, e a receita não tem categoria.
ALTER TABLE T_FIN_TRANSACAO MODIFY (ds_transacao NULL);
ALTER TABLE T_FIN_TRANSACAO MODIFY (id_categoria NULL);
-- Receitas já lançadas podem ter categoria: sem ela a categoria de receita ficaria presa a elas.
UPDATE T_FIN_TRANSACAO SET id_categoria = NULL WHERE tp_transacao = 'RECEITA';
ALTER TABLE T_FIN_TRANSACAO ADD CONSTRAINT CK_FIN_TRANSACAO_RECEITA
    CHECK (tp_transacao <> 'RECEITA' OR (ds_transacao IS NOT NULL AND id_categoria IS NULL));
ALTER TABLE T_FIN_TRANSACAO ADD CONSTRAINT CK_FIN_TRANSACAO_GASTO
    CHECK (tp_transacao <> 'DESPESA' OR id_categoria IS NOT NULL);

CREATE SEQUENCE SQ_FIN_INVESTIMENTO START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SQ_FIN_OBJETIVO START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

CREATE TABLE T_FIN_INVESTIMENTO (
    id_investimento  NUMBER(19)          NOT NULL,
    tp_investimento  VARCHAR2(20 CHAR)   NOT NULL,
    nm_investimento  VARCHAR2(100 CHAR)  NOT NULL,
    nm_instituicao   VARCHAR2(100 CHAR)  NOT NULL,
    vl_investimento  NUMBER(15,2)        NOT NULL,
    dt_investimento  DATE                NOT NULL,
    dt_vencimento    DATE,
    id_usuario       NUMBER(19)          NOT NULL,
    CONSTRAINT PK_FIN_INVESTIMENTO PRIMARY KEY (id_investimento),
    CONSTRAINT FK_FIN_INVESTIMENTO_USUARIO FOREIGN KEY (id_usuario)
        REFERENCES T_FIN_USUARIO (id_usuario) ON DELETE CASCADE,
    CONSTRAINT CK_FIN_INVESTIMENTO_TIPO
        CHECK (tp_investimento IN ('CDB', 'TESOURO', 'POUPANCA', 'FIIS', 'ACOES')),
    CONSTRAINT CK_FIN_INVESTIMENTO_VENC CHECK (dt_vencimento >= dt_investimento)
);

CREATE TABLE T_FIN_OBJETIVO (
    id_objetivo    NUMBER(19)          NOT NULL,
    nm_objetivo    VARCHAR2(100 CHAR)  NOT NULL,
    ds_objetivo    VARCHAR2(255 CHAR),
    vl_necessario  NUMBER(15,2)        NOT NULL,
    dt_alvo        DATE                NOT NULL,
    id_usuario     NUMBER(19)          NOT NULL,
    CONSTRAINT PK_FIN_OBJETIVO PRIMARY KEY (id_objetivo),
    CONSTRAINT FK_FIN_OBJETIVO_USUARIO FOREIGN KEY (id_usuario)
        REFERENCES T_FIN_USUARIO (id_usuario) ON DELETE CASCADE
);

CREATE INDEX IX_FIN_INVESTIMENTO_USUARIO ON T_FIN_INVESTIMENTO (id_usuario);
CREATE INDEX IX_FIN_OBJETIVO_USUARIO ON T_FIN_OBJETIVO (id_usuario);
