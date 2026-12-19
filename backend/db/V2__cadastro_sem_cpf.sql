-- O cadastro deixou de pedir CPF e telefone (menos dados pessoais guardados, LGPD art. 6, III).
-- A coluna do CPF passa a aceitar NULL (a restrição UNIQUE aceita vários). As senhas em texto puro são
-- sobrescritas mais abaixo.
ALTER TABLE T_FIN_USUARIO MODIFY (nr_cpf NULL);

-- Contas criadas antes do hash guardavam a senha em texto puro (LGPD art. 46). O valor abaixo não é um
-- hash válido, então nenhuma delas entra; a pessoa recupera o acesso por "Esqueci minha senha".
UPDATE T_FIN_USUARIO SET ds_senha = 'v0$desativada' WHERE ds_senha NOT LIKE 'v1$%';
COMMIT;
