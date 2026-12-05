# Auditoria e reforço de segurança da CFA Angola

## Objectivo
Executar o prompt-mestre enviado sobre o projecto actual: verificar riscos reais nas camadas da aplicação e corrigir apenas falhas confirmadas, preservando funcionalidades, dados e arquitectura existentes.

## Plano de trabalho
1. **Estabelecer o estado de segurança:** consultar os resultados disponíveis dos scanners, executar a verificação rápida do backend, a análise profunda e a análise de dependências; recolher também o resultado do linter da base de dados.
2. **Mapear as áreas críticas:** rever autenticação e permissões, rotas e operações de gestão, tabelas/políticas, armazenamento, funções, formulários, segredos, cabeçalhos e verificações automáticas de regressão já existentes. Relacionar cada risco com evidência do código, configuração ou scanner.
3. **Priorizar e corrigir:** tratar primeiro problemas confirmados críticos/altos; depois corrigir riscos médios relevantes. Não alterar funcionalidades sem motivo de segurança, não apagar dados nem executar testes destrutivos. Para alterações de esquema, usar o mecanismo oficial de migrações e preservar compatibilidade.
4. **Verificar as correcções:** repetir os testes e scanners aplicáveis; executar os testes de regressão e verificar fluxos legítimos sem atacar serviços de terceiros ou dados reais. Registar cada resultado como aprovado, reprovado, não testado ou não aplicável.
5. **Entregar o relatório:** resumir arquitectura e superfície analisadas, evidências e gravidade dos achados, alterações feitas, resultados de teste, pendências e classificação final de prontidão — sem prometer segurança absoluta.

## Limites e critérios
- Não presumir que pagamentos, planos pagos ou multiempresa existem; avaliar essas áreas somente se forem encontradas no projecto.
- Não marcar alertas como falsos positivos sem justificativa e evidência; não ignorar findings automaticamente.
- Não revelar valores de segredos. Caso uma credencial privada exposta exija rotação, indicar a acção sem a reproduzir.
- Testes de autorização serão não destrutivos e usarão apenas sessões/dados de teste disponíveis; qualquer cenário sem condições seguras será marcado como não testado.
- A análise profunda pode continuar em segundo plano e exigir uma verificação posterior para incorporar o resultado final.

## Detalhes técnicos
A aplicação observada usa React/Vite e Lovable Cloud, com funções serverless, políticas de acesso na base de dados e um pipeline de regressão de segurança já presente. As conclusões serão limitadas às ferramentas, dados e configurações acessíveis neste ambiente; não se afirmará validação de produção, inbox de email ou infraestrutura externa sem evidência directa.
