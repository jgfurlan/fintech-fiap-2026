-- O cadastro deixou de pedir CPF e telefone (menos dados pessoais guardados, LGPD art. 6, III).
-- Somente relaxa a coluna: nada aqui apaga dados. A restrição UNIQUE do CPF aceita vários NULL.
ALTER TABLE T_FIN_USUARIO MODIFY (nr_cpf NULL);
