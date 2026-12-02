# Executor e publicador — preparação, sem ativação

Checkpoint de 02/12/2026 na branch `preparacao/executor-ia`. Este diretório contém bibliotecas e testes; NÃO há serviço executor ou publicador operacional. Produção e HOMOLOG continuam nas versões anteriores.

## Implementado e testado localmente

- Planejador OpenAI com saída estruturada, metadados técnicos projetados, quatro arquivos permitidos e limites de tamanho. Não executa ferramentas ou comandos.
- Escrita GitHub apenas em nova branch `automation/candidate/<id>`, com um commit filho da base, sem alterar branches existentes, dependências, workflows ou credenciais.
- Adaptador Railway com projeto, ambiente e serviço fixos por cliente; o cliente de HOMOLOG não expõe publicação em produção.
- Fila persistente com orçamento de duas propostas por 24 horas, deduplicação, comparação de estado/versão e histórico transacional.
- Núcleo de publicação exige confirmação Master do manifesto exato, CI, revisão ativa em HOMOLOG e evidência de WhatsApp revalidados. Uma tentativa é reivindicada no banco antes da chamada externa. Resultado incerto exige revisão, sem repetir a publicação.
- Onze testes sintéticos do núcleo e sete testes do observador/HTTP de CI aprovados localmente. O teste de falha ao gravar auditoria após deploy detectou uma Promise sem await; corrigido e revalidado. Não houve chamada real à OpenAI, GitHub de candidatos ou Railway de publicação nesses testes.

## Credenciais diferentes

`OPEN_AI_KEY` autoriza chamadas à OpenAI. Tokens de consumo do modelo não dão acesso ao GitHub ou Railway.

O futuro executor precisará de credencial GitHub restrita a `arrobajunior/WA-Arroba` com Contents de leitura/escrita e Actions de leitura, além de token de projeto Railway exclusivo de HOMOLOG. O publicador separado precisará de token Railway exclusivo de PRODUCTION. Não cadastrar a credencial de produção no app nem no executor que prepara código.

Os serviços separados, suas variáveis e suas credenciais ainda NÃO foram provisionados. Não enviar valores no chat, nos arquivos ou nos logs. A conexão GitHub/Railway deste chat também não é uma credencial disponível à aplicação em execução.

## Falta antes de habilitar

1. Criar composição dos serviços, configuração, autenticação independente do Master, banco privado e roles próprias. O schema SQL é apenas uma preparação; não foi aplicado a banco real.
2. Isolar execução de candidatos no CI e restringir rede/segredos. Só depois habilitar o prefixo de branches de candidatos no workflow. A lista de arquivos permitidos NÃO é uma sandbox de JavaScript.
3. Implementar coletor confiável de envio com ACK e recebimento independente em WhatsApp real, vinculado ao job/revisão/instância exclusiva. Os adaptadores de probe nos testes são simulados; não são prova de entrega real.
4. Conectar diagnóstico à fila, integrar notificação/aprovação ao painel e validar o fluxo completo em HOMOLOG com as credenciais próprias.
5. Acompanhar conclusão do deploy e saúde posterior; implementar e testar retorno à versão anterior. O núcleo atual encerra a solicitação no estado deploying e não executa rollback.
6. Revisar a promoção de código: o manifesto atual identifica commit e árvore Git. Railway reconstrói a imagem dessa revisão; o digest não identifica uma imagem binária imutável. Não confundir com o ZIP de evidências do CI.
7. Atualizações de bibliotecas/package.json não pertencem à allowlist atual. Exigem receita confiável ou revisão humana; não prometer correção automática de toda mudança do WhatsApp.

Rodar `npm run test:automation` e `node --test postgres/github-ci.test.mjs`. Testes locais não substituem CI completo nem homologação com WhatsApp real. Nenhum Dockerfile ou entrypoint importa este diretório no checkpoint.
