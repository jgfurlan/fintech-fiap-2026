-- Cria o schema da Fintech numa conta Oracle que já tem outras tabelas (como a da FIAP).
-- Uso, na raiz do projeto, sem a senha na linha de comando (o sqlplus a pergunta):
--   sqlplus -L SEU_RM@//oracle.fiap.com.br:1521/SERVICO @backend/db/fiap/aplicar.sql backend/db
-- O argumento é a pasta com o V1, o V2 e o V3: o sqlplus não resolve "../" a partir do script, e um
-- caminho relativo ao diretório atual só vale se você roda na raiz do projeto.
-- Para no primeiro erro. Antes de qualquer DDL, recusa a conta se ela já tiver qualquer objeto das
-- famílias T_FIN_, SQ_FIN_, IX_FIN_, PK_FIN_, UN_FIN_, FK_FIN_ ou CK_FIN_: o V2 e o V3 alteram
-- tabelas T_FIN_ e nunca devem rodar sobre tabelas que não foram criadas pelo V1 deste mesmo passo.
-- Só cria e altera objetos dessas famílias; as tabelas TB_* e qualquer outra coisa da conta não entram.
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
WHENEVER OSERROR EXIT FAILURE
SET SERVEROUTPUT ON
-- O &1 abaixo precisa da substituição ligada, mesmo que a sessão a tenha desligado.
SET DEFINE ON

DECLARE
  achados NUMBER := 0;
BEGIN
  -- V1-V3 usam nomes sem schema: precisam cair na conta da sessão, não num CURRENT_SCHEMA herdado
  -- (ALTER SESSION SET CURRENT_SCHEMA), e a checagem abaixo olha só a conta da sessão.
  IF SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> SYS_CONTEXT('USERENV', 'SESSION_USER') THEN
    RAISE_APPLICATION_ERROR(-20002, 'CURRENT_SCHEMA difere da conta da sessão; nada foi criado.');
  END IF;
  -- O destino sai no log sem o nome da conta.
  DBMS_OUTPUT.PUT_LINE('destino: servidor=' || SYS_CONTEXT('USERENV', 'SERVER_HOST') ||
    ' banco=' || SYS_CONTEXT('USERENV', 'DB_NAME') || ' servico=' || SYS_CONTEXT('USERENV', 'SERVICE_NAME'));
  FOR o IN (
    SELECT object_type || ' ' || object_name AS descricao FROM user_objects
     WHERE REGEXP_LIKE(object_name, '^(T|SQ|IX|PK|UN|FK|CK)_FIN_')
    UNION ALL
    SELECT 'CONSTRAINT ' || constraint_name FROM user_constraints
     WHERE REGEXP_LIKE(constraint_name, '^(PK|UN|FK|CK)_FIN_')
  ) LOOP
    DBMS_OUTPUT.PUT_LINE('já existe: ' || o.descricao);
    achados := achados + 1;
  END LOOP;
  IF achados > 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'A conta já tem ' || achados || ' objeto(s) da Fintech; nada foi criado.');
  END IF;
END;
/

@"&1/V1__schema.sql"
@"&1/V2__cadastro_sem_cpf.sql"
@"&1/V3__quadro5.sql"

-- A frase de sucesso só sai se o schema existe de fato: sem conexão, o sqlplus ignora os comandos
-- seguintes (SP2-0640) sem mudar o status de saída, e um PROMPT fixo mentiria.
BEGIN
  DECLARE
    tabelas NUMBER;
    sequencias NUMBER;
  BEGIN
    SELECT COUNT(*) INTO tabelas FROM user_tables
     WHERE table_name IN ('T_FIN_USUARIO', 'T_FIN_CATEGORIA', 'T_FIN_TRANSACAO', 'T_FIN_INVESTIMENTO', 'T_FIN_OBJETIVO');
    SELECT COUNT(*) INTO sequencias FROM user_sequences
     WHERE sequence_name IN ('SQ_FIN_USUARIO', 'SQ_FIN_CATEGORIA', 'SQ_FIN_TRANSACAO', 'SQ_FIN_INVESTIMENTO', 'SQ_FIN_OBJETIVO');
    IF tabelas <> 5 OR sequencias <> 5 THEN
      RAISE_APPLICATION_ERROR(-20003, 'O schema da Fintech ficou incompleto.');
    END IF;
    DBMS_OUTPUT.PUT_LINE('Schema da Fintech criado. Nenhuma tabela TB_* foi tocada.');
  END;
END;
/
EXIT
