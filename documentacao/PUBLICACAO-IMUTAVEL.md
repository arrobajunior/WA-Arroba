# Publicação por imagem imutável — estado em 03/12/2026

## O que está comprovado
O ensaio real `b37cdb074918ef3275fbd586` em HOMOLOG confirmou entrega e resposta entre as contas exclusivas finais 7700 e 9612. Registro 118 no log de segurança. Isso não autoriza promoção de código nem substitui uma atestação independente.

## Código preparado nesta etapa
- `automation/oci-manifest.mjs`: contrato estrito de imagem OCI e da imagem anterior, revisão/base, CI, deploys, hashes das atestações e prova de entrega. Validade máxima de 15 minutos; o hash cobre todo o contrato.
- `automation/evidence-verifier.mjs`: assinaturas Ed25519 distintas de build e WhatsApp, consultas independentes e nova leitura dos deploys; agora preserva também o digest da imagem de produção.
- `postgres/release-flow.mjs`: recebe somente manifesto OCI validado do verificador injetado, liga-o ao diagnóstico, conserva evidência e prazo originais e confere novamente antes de gravar a aprovação Master. Rejeita os relatórios antigos com apenas booleans/run_id.
- `automation/oci-publisher.mjs`: núcleo sem credenciais ou transporte de rede padrão. Aceita somente adapter de imagem restrito ao app de produção configurado; nova verificação antes do envio; claim persistido exclui publicações simultâneas, inclusive de propostas diferentes.
- `automation/store.mjs`: lock de publicação compartilhado. Publicação em andamento ou incerta bloqueia outra proposta até revisão.
- Export canônico `createPublishEngine` aponta ao núcleo OCI. O algoritmo histórico permanece apenas como `createLegacyTestPublishEngine` para regressões; não compor em serviços.
- Reconciliação só grava `published` depois de observar SUCCESS, revisão, digest, deploy, serviço/ambiente e instância atual correspondentes. Timeout, resposta inválida, falha de auditoria após envio ou reinício nunca repetem o deploy automaticamente.
- O diálogo de revisão preparado mostra a imagem testada, a imagem anterior e o horário da prova de entrega quando esses dados estiverem disponíveis.

O digest anterior é preservado para um futuro retorno controlado. **Esta etapa não implementa rollback automático nem o autoriza.** Também não cria registro OCI, chaves de assinatura, publicador acessível por HTTP, credencial de produção ou um serviço novo.

## Situação operacional
Código preparado/publicado não significa implantação. Nenhum deploy ou variável é alterado nesta etapa. O app HOMOLOG segue na revisão 4f79ced421408e4005839122de6ea162093b28f5; a ponta privada executou edf8d78dfeb269ef791b531be8b7c03322318b79 no ensaio real. WA-Reparo continua com AUTOMATION_ENABLED=false, sem mudanças. O factory do servidor ainda não injeta verifyEvidence/publisherReady: o painel permanece sem aprovação de produção habilitada.

A Railway executou uma revisão diferente do commitSha configurado no último deploy da ponta. Configuração de fonte não é prova de versão executada. A publicação futura deve usar a imagem por digest e conferir o resultado efetivo; não promover uma branch inteira nem confiar apenas em metadados de configuração.

## Critérios para concluir, em ordem
1. Construir e armazenar uma imagem OCI real do candidato baseado na produção atual, com harness confiável externo e atestação independente. Escolher/configurar registro privado e acesso mínimo de leitura pela Railway.
2. Criar a composição confiável do verificador com adapters somente leitura para GitHub/CI, plataforma/artefato e recibos WhatsApp assinados. As chaves privadas de build e peer não podem ficar no app, na IA ou no candidato.
3. Assinar a prova real na ponta independente a partir dos eventos próprios; o relatório HMAC atual compartilhado com o app continua sendo smoke operacional e não serve sozinho como atestação de release.
4. Criar serviço broker separado, com credencial mínima de produção, adapter image-only com precondição de baseline/ausência de operação pendente e autenticação da decisão Master. O adapter precisa demonstrar compare-and-set ou exclusão equivalente; uma leitura seguida de escrita sem proteção não elimina corrida com deploy manual.
5. Ligar a oferta/decisão do painel ao broker de forma autenticada, conservando manifesto/diagnóstico/evidência. Uma aprovação no ledger do painel não é, por si só, autorização transportada ao broker.
6. Homologar todo o fluxo com cenário descartável: falsificação, evidência velha, digest diferente, concorrência, interrupção, autorização expirada e mudança manual de produção. Implementar retorno monitorado com escopo explícito de aprovação.
7. Só apresentar pedido de produção quando houver uma imagem real, testes independentes atuais e plano de retorno concreto. A decisão é do Master; a IA não aprova.

## Validação desta etapa
Suíte local ampla: 75 testes aprovados (automação, verificador, ledger, papéis/CSRF/API). Regressão adicional de expiração/mudança após aprovação passou. Após migração do export canônico, 22 testes do motor e publicador passaram. Sintaxe da UI conferida. Todos esses testes usam fixtures/adapters simulados; não são deploys ou novos testes reais de WhatsApp. Consultar HISTORICO.md para resultados de CI após o push.

## Continuidade
Não reenviar ensaios antigos nem renovar sessões. Foram usados três ensaios nas últimas 24h no último registro operacional, com limite de quatro. Preservar volume, banco, chaves e sessões. Não copiar conversas, números completos ou segredos para documentação. Produção permanece na revisão 971135dff273060dbaab8124231a782b25a50c44; reconferir antes de operar.


### Validação final da etapa — 03/12/2026

As quatro CIs passaram sem etapas puladas: bootstrap47169102276, peer47169102203, sandbox47169102214 e PostgreSQL47169114945. Nenhum deploy nesta etapa. O índice de retomada também está na main em documentacao/ESTADO-ATUAL.md. Consultar o histórico para SHAs e limites; integração operacional de assinatura/registro/broker permanece pendente.
