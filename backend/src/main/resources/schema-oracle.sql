-- =============================================================================
-- FIAP ADS - FASE 7 INTEGRATION - GRAND FINALE (GRUPO 46)
-- Script DDL & DML para Banco de Dados Oracle FIAP
-- =============================================================================

-- 1. DROP DE TABELAS E SEQUENCES (CASO EXISTAM)
BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE TB_TRANSACAO CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE TB_CATEGORIA CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE TB_USUARIO CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE SQ_TB_USUARIO';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE SQ_TB_CATEGORIA';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE SQ_TB_TRANSACAO';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- 2. CRIAÇÃO DAS SEQUÊNCIAS
CREATE SEQUENCE SQ_TB_USUARIO START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SQ_TB_CATEGORIA START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SQ_TB_TRANSACAO START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- 3. CRIAÇÃO DAS TABELAS
CREATE TABLE TB_USUARIO (
    id_usuario   NUMBER(10)       NOT NULL,
    nm_usuario   VARCHAR2(100)    NOT NULL,
    ds_email     VARCHAR2(120)    NOT NULL,
    ds_senha     VARCHAR2(100)    NOT NULL,
    nr_cpf       VARCHAR2(14)     NOT NULL,
    nr_telefone  VARCHAR2(20),
    dt_cadastro  DATE             DEFAULT SYSDATE NOT NULL,
    CONSTRAINT PK_TB_USUARIO PRIMARY KEY (id_usuario),
    CONSTRAINT UN_USUARIO_EMAIL UNIQUE (ds_email),
    CONSTRAINT UN_USUARIO_CPF UNIQUE (nr_cpf)
);

CREATE TABLE TB_CATEGORIA (
    id_categoria     NUMBER(10)       NOT NULL,
    nm_categoria     VARCHAR2(60)     NOT NULL,
    ds_categoria     VARCHAR2(255),
    ds_icone         VARCHAR2(50),
    vl_limite_mensal NUMBER(12, 2),
    tp_categoria     VARCHAR2(20)     NOT NULL,
    CONSTRAINT PK_TB_CATEGORIA PRIMARY KEY (id_categoria),
    CONSTRAINT CK_CATEGORIA_TIPO CHECK (tp_categoria IN ('RECEITA', 'DESPESA', 'AMBOS'))
);

CREATE TABLE TB_TRANSACAO (
    id_transacao   NUMBER(10)       NOT NULL,
    ds_transacao   VARCHAR2(150)    NOT NULL,
    vl_transacao   NUMBER(12, 2)    NOT NULL,
    dt_transacao   DATE             DEFAULT SYSDATE NOT NULL,
    tp_transacao   VARCHAR2(20)     NOT NULL,
    id_usuario     NUMBER(10)       NOT NULL,
    id_categoria   NUMBER(10)       NOT NULL,
    ds_observacao  VARCHAR2(255),
    CONSTRAINT PK_TB_TRANSACAO PRIMARY KEY (id_transacao),
    CONSTRAINT FK_TRANSACAO_USUARIO FOREIGN KEY (id_usuario) REFERENCES TB_USUARIO (id_usuario) ON DELETE CASCADE,
    CONSTRAINT FK_TRANSACAO_CATEGORIA FOREIGN KEY (id_categoria) REFERENCES TB_CATEGORIA (id_categoria),
    CONSTRAINT CK_TRANSACAO_TIPO CHECK (tp_transacao IN ('RECEITA', 'DESPESA'))
);

-- 4. CARGA INICIAL DE DADOS DE TESTE (SEEDS)
INSERT INTO TB_USUARIO (id_usuario, nm_usuario, ds_email, ds_senha, nr_cpf, nr_telefone, dt_cadastro)
VALUES (SQ_TB_USUARIO.NEXTVAL, 'Administrador Fintech', 'admin@fintech.com', 'admin123', '123.456.789-00', '(11) 98765-4321', SYSDATE);

INSERT INTO TB_USUARIO (id_usuario, nm_usuario, ds_email, ds_senha, nr_cpf, nr_telefone, dt_cadastro)
VALUES (SQ_TB_USUARIO.NEXTVAL, 'Aluno Teste', 'aluno@example.com', 'fiap2026', '000.000.000-00', '(11) 90000-0000', SYSDATE);

INSERT INTO TB_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_TB_CATEGORIA.NEXTVAL, 'Salário & Remuneração', 'Salário fixo, bônus e freelances', 'briefcase', NULL, 'RECEITA');

INSERT INTO TB_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_TB_CATEGORIA.NEXTVAL, 'Alimentação & Mercado', 'Supermercado, restaurantes e delivery', 'shopping-cart', 1200.00, 'DESPESA');

INSERT INTO TB_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_TB_CATEGORIA.NEXTVAL, 'Moradia & Contas', 'Aluguel, condomínio, luz e internet', 'home', 2500.00, 'DESPESA');

INSERT INTO TB_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_TB_CATEGORIA.NEXTVAL, 'Transporte', 'Combustível, transporte público e aplicativos', 'car', 600.00, 'DESPESA');

INSERT INTO TB_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_TB_CATEGORIA.NEXTVAL, 'Lazer & Cultura', 'Cinema, viagens, jogos e entretenimento', 'smile', 500.00, 'DESPESA');

INSERT INTO TB_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_TB_TRANSACAO.NEXTVAL, 'Salário Mensal Tech Lead', 8500.00, SYSDATE - 5, 'RECEITA', 1, 1, 'Depósito em conta corrente');

INSERT INTO TB_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_TB_TRANSACAO.NEXTVAL, 'Supermercado do Mês', 650.40, SYSDATE - 4, 'DESPESA', 1, 2, 'Compras no Pão de Açúcar');

INSERT INTO TB_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_TB_TRANSACAO.NEXTVAL, 'Aluguel Apartamento', 2100.00, SYSDATE - 3, 'DESPESA', 1, 3, 'Boleto QuintoAndar');

INSERT INTO TB_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_TB_TRANSACAO.NEXTVAL, 'Combustível Posto Shell', 180.00, SYSDATE - 2, 'DESPESA', 1, 4, 'Abastecimento semanal');

INSERT INTO TB_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_TB_TRANSACAO.NEXTVAL, 'Cinema com Pipoca', 75.00, SYSDATE - 1, 'DESPESA', 1, 5, 'Ingresso IMAX');

COMMIT;
