# Executor e publicador — validação de acesso, sem reparos automáticos

Atualização de 02/12/2026 na branch `preparacao/executor-ia`. O WA-Reparo recebe agora um bootstrap separado de validação de acesso. Ainda NÃO executa propostas, alterações, testes de WhatsApp ou publicações. O fluxo completo de executor/publicador permanece em preparação.

## Fase atual: access-check

### Próxima revisão: fila de conferências técnicas

`postgres/inspection-queue.mjs` usa o ledger PostgreSQL existente em HOMOLOG para tarefas de conferência de acesso vinculadas a diagnósticos concluídos. Sem alteração de schema. Reserva transacional no settings row, limite de2tarefas/24h, deduplicação por diagnóstico, claim exclusivo com prazo2min, resultado terminal sem repetição automática e histórico com autoria. Resultado bem-sucedido continua bloqueado por isolamento de candidatos/WhatsApp/verificador/publicador pendentes; não gera release.verified nem autorização.

O WA-Reparo consome essa fila por HTTPS no domínio fixo do painelHOMOLOG, com assinaturaHMAC de segredo próprio, método/caminho/corpo/timestamp/nonce vinculados. Não recebe senha do painel, banco, conversas, telefone ou credencial WhatsApp. Não tem endpoint próprio para comandos. Rotas internas só aceitam status/claim/resultado de conferência; não aceitam patches, URLs, testes aprovados, decisões ou deploys. Chamadas vazias de polling não geram auditoria; relatórios iguais só registram mudanças/heartbeat diário. O segredoREPAIR_BRIDGE_SECRET fica apenas em variáveis desses dois serviços. REPAIR_INSPECTIONS_ENABLED controla conferências; AUTOMATION_ENABLED continua false. O runtime do painel recusa ativação fora do contexto exato deHOMOLOG.

AdministraçãoGeral→IAehomologação mostra worker, fila, autorias, estados e bloqueios; admins podem enfileirar um diagnóstico existente sem outra chamadaOpenAI. Diagnósticos novos também podem gerar uma conferência quando a integração estiver habilitada. Esta revisão ainda exige CI/deploy/ensaio real para ser declarada operacional. A fase de reparação de código permanece pendente.

`Dockerfile.repair` inclui somente módulos de contexto/validação, cliente de leitura, auditoria e HTTP mínimo. Não inclui engine de tarefas, planejador OpenAI, escritores GitHub ou publicador. `scripts/start-repair.mjs` exige projeto/ambiente/serviço exatos e `AUTOMATION_ENABLED=false`; recusa ativação prematura e credenciais de produção identificadas. O serviço recebe GITHUB_TOKEN e RAILWAY_HOMOLOG_TOKEN diretamente das variáveis cadastradas pelo usuário, sem expô-las nos relatórios.

A cada inicialização e a cada15min confere autenticação GitHub e leitura da referência homolog/central-ia, descarta identidade do usuário e valida projectToken no Railway antes de consultar a revisão estável de WA-Homolog. Não testa permissão de escrita nem faz mutations. Relatórios registram códigos fixos, SHAs e IDs técnicos. A chave GitHub só sai para api.github.com; a chave Railway só para backboard.railway.com. TLS padrão e redirects recusados.

`/health` verifica processo vivo; `/ready` responde200 somente após ambos os acessos aprovados,503 caso contrário. Não existe endpoint para receber jobs, aprovações, credenciais ou deploys. Nenhum domínio público é necessário nesta fase.

Volume exclusivo `/app/data` guarda `access-audit.ndjson`, permissões0600, sincronização em disco e sequência encadeada por hashes. Registra mudanças e heartbeat diário; repetição idêntica é suprimida no histórico, sem interromper as conferências. Limite8MiB; corrupção/limite/falha de gravação interrompem o bootstrap em vez de apagar histórico. Isso é um diário operacional local, não substitui o futuro ledger PostgreSQL com roles e auditoria independente nem oferece imutabilidade contra um administrador do volume. Quando Railway inicia como root para preparar volume, o bootstrap ajusta apenas seus próprios arquivos e baixa para UID/GID1000 antes de abrir HTTP ou usar credenciais.

Workflow repair-readiness.yml testa esta branch de preparação (não candidatos da IA), executa testes sintéticos e valida imagem real sem rede/credenciais em filesystem somente leitura, inclusive preparação de volume root e queda de privilégios. CI/deploy reais precisam ser conferidos antes de registrar como aprovados.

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

WA-Reparo já foi criado vazio em HOMOLOG e o usuário informou ter cadastrado GITHUB_TOKEN e RAILWAY_HOMOLOG_TOKEN. O bootstrap deve validar as leituras antes de afirmar que funcionam. WA-Publicador, credencial de produção e schemas/roles de controle ainda não foram provisionados. Não enviar valores no chat, nos arquivos ou nos logs. A conexão GitHub/Railway deste chat também não é uma credencial disponível à aplicação em execução.

## Falta antes de habilitar

1. Criar composição dos serviços, configuração, autenticação independente do Master, banco privado e roles próprias. O schema SQL é apenas uma preparação; não foi aplicado a banco real.
2. Isolar execução de candidatos no CI e restringir rede/segredos. Só depois habilitar o prefixo de branches de candidatos no workflow. A lista de arquivos permitidos NÃO é uma sandbox de JavaScript.
3. Implementar coletor confiável de envio com ACK e recebimento independente em WhatsApp real, vinculado ao job/revisão/instância exclusiva. Os adaptadores de probe nos testes são simulados; não são prova de entrega real.
4. Conectar diagnóstico à fila, integrar notificação/aprovação ao painel e validar o fluxo completo em HOMOLOG com as credenciais próprias.
5. Acompanhar conclusão do deploy e saúde posterior; implementar e testar retorno à versão anterior. O núcleo atual encerra a solicitação no estado deploying e não executa rollback.
6. Revisar a promoção de código: o manifesto atual identifica commit e árvore Git. Railway reconstrói a imagem dessa revisão; o digest não identifica uma imagem binária imutável. Não confundir com o ZIP de evidências do CI.
7. Atualizações de bibliotecas/package.json não pertencem à allowlist atual. Exigem receita confiável ou revisão humana; não prometer correção automática de toda mudança do WhatsApp.

Rodar `npm run test:automation` e `node --test postgres/github-ci.test.mjs`. Testes locais não substituem CI/Docker nem homologação com WhatsApp real. O Dockerfile.repair importa somente o bootstrap de leitura; os outros Dockerfiles/entrypoints continuam sem importar o executor.
