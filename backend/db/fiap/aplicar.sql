-- Cria o schema da Fintech numa conta Oracle que já tem outras tabelas (como a da FIAP).
-- Uso, na raiz do projeto, sem a senha na linha de comando (o sqlplus a pergunta):
--   sqlplus -L SEU_RM@//oracle.fiap.com.br:1521/SERVICO @backend/db/fiap/aplicar.sql
-- Para no primeiro erro. Antes de qualquer DDL, recusa a conta se ela já tiver qualquer objeto das
-- famílias T_FIN_, SQ_FIN_, IX_FIN_, PK_FIN_, UN_FIN_, FK_FIN_ ou CK_FIN_: o V2 e o V3 alteram
-- tabelas T_FIN_ e nunca devem rodar sobre tabelas que não foram criadas pelo V1 deste mesmo passo.
-- Só cria e altera objetos dessas famílias; as tabelas TB_* e qualquer outra coisa da conta não entram.
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
WHENEVER OSERROR EXIT FAILURE
SET SERVEROUTPUT ON

DECLARE
  achados NUMBER := 0;
BEGIN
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

@@../V1__schema.sql
@@../V2__cadastro_sem_cpf.sql
@@../V3__quadro5.sql

PROMPT Schema da Fintech criado. Nenhuma tabela TB_* foi tocada.
EXIT
