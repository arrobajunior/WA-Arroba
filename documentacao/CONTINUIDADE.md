## 04/12/2026 — Imagem única publicada e autenticada; patch HOMOLOG pronto

Artefato privado verificado: ghcr.io/arrobajunior/wa-arroba-homolog-private@sha256:95806e2022e1c91272a2683d54ceed56848c98b9b2f2440e9cfe995554d1190c. Fonte7b445d31269223bca17db1a212185afe3b84136e, builder31ff96f36db717eb2d7d7bad7cd06ad3b95e5e9e. CI fonte47414906454/job145327933139 SUCCESS; build/verificação47415777655, jobs145330975125 e145332049439 SUCCESS. Verificador separado somente leitura autenticou assinatura GitHub, workflow/revisão/source-ref exatos, predicate, digest, fonte/CI e privacidade sem vínculo; baixou o mesmo digest, conferiu metadados embutidos e guarda offline. Proveniência é release_candidate/production_authorized=false, não aprovação de produção. Bootstrap anterior preservado.

Patch Railway84673699-8ba4-48f4-849d-bdd973ed33a8 revisado, somente WA-Homolog/HOMOLOG: seis campos (origem por digest, remoção de repo/branch/commit, startCommand=node scripts/release-entry.mjs e HOMOLOG_CI_BRANCH=preparacao/imagem-promovivel). Sem volume/banco/rede/outro serviço; não aplicado. Serviço atual permanece71b7c753-a881-4e85-8881-61de76c1b603 SUCCESS. Usuário autorizou finalizar HOMOLOG e está sendo orientado a cadastrar token GitHub classic read:packages no campo Registry Credentials/GitHub Access Token da Railway; NÃO é token WA-Reparo nem variável do app. Configuração de registro privado requer planoPro conforme documentação oficial. Não expor token no chat/GitHub/logs.

Próximo concreto: credencial GHCR no serviço; revalidar patch inteiro e aplicar somente HOMOLOG; observar SUCCESS e fonte por digest, imagem.runtime7b445d3, TLS/auth/sessões e CI; executar um novo teste com nonce/digest atuais dentro de4/24h. Não renovar teste antigo nem declarar homologação completa antes disso. Composição independente/publicador automático ainda não estão ativados nos serviços. Promoção futura manual/controlada usa o MESMO digest com aprovação exata e preserva PostgreSQL/volume; não recompila nem volta ao SQLite. Produção4963ee6a-ce0b-45e4-86be-48dff1d0a116 intacta por esta etapa. Plano em IMAGEM-PROMOVIVEL.md; PR8/PR9.

## 04/12/2026 — Fonte da imagem única validada; build assinado em preparação

Fonte fixa7b445d31269223bca17db1a212185afe3b84136e e árvore fb9f299bdd3d814b4fa2dab5e6284a9b37ad833d. CI47414906454/job145327933139 SUCCESS:64 testes existentes,193PG aprovados/1 opcional ignorado,81 automação/entrada e ensaio PG TCP/TLS/permissões/concorrência/dump-restore real separado aprovado. Builds PostgreSQL/HOMOLOG/release e guardas passaram. O opcional da suíte foi executado separadamente, não ficou sem verificação.

Builder na branch infra/imagem-promovivel fixa fonte/CI/attempt/blob e usa somente credencial package-only já existente. Assinatura de candidato não concede produção. Segundo job independente sem token de escrita verifica identidade GitHub, pacote privado sem vínculo, digest/predicate exatos, metadados da imagem baixada e guarda sem rede; pipeline ainda em conferência. Nenhuma variável/deploy/mensagem/produção alterado. Não aplicar imagem antes de verificar job independente. Credencial de leitura GHCR na Railway é configuração do usuário; não é token WA-Reparo. Ver IMAGEM-PROMOVIVEL.md.

## 04/12/2026 — Imagem única para homologação e futura promoção em preparação

Branch preparacao/imagem-promovivel: Dockerfile.release com inicialização por contexto exato do projeto/serviço/ambiente e revisão embutida no artefato. Mesma imagem contém PostgreSQL e isolamento HOMOLOG, sem recompilação na futura promoção; modo produção exige WA_RUNTIME_MODE=production e configuração runtime/CA existente, recusando variáveis de ensaio. Não usa SQLite nem migra o banco automaticamente.28 testes locais de entrada/runtime/observador passaram; CI remoto com builds, guardas e PostgreSQL real ainda pendente. Nenhum deploy/variável/mensagem/produção alterado. Detalhes e plano em IMAGEM-PROMOVIVEL.md.

## 04/12/2026 — Composição independente de recibo, banco e imagem preparada

Branch `preparacao/atestacao-app`: leitor do ensaio no banco em transação read-only, composição Ed25519+registros persistidos+implantação OCI por digest e integração opcional/exclusiva ao verificador existente implementados. Rechecagem de identidade, nonce, mensagens, revisão, auditoria completa, janela de90s, prazo de15min e plataforma imutável entre leituras; leitura lenta não renova prova. Recibo parcial da ponta continua sem autoridade para release.

113 testes locais aprovados/zero falhas/skips, incluindo leitor em PostgreSQL embarcado, integração de evidências e regressões de aprovação/publicação. CI remoto [47411447163](https://github.com/arrobajunior/WA-Arroba/actions/runs/47411447163), job145315723426 SUCCESS:113 aprovados, zero falhas/skips na revisão7e2c8321ae239b8a490d607c43b37c636acc6fd7; [PR #7](https://github.com/arrobajunior/WA-Arroba/pull/7). Sem deploy, variável, mensagem nova ou mudança em produção/HOMOLOG. Railway conferida: app permanece71b7c753-a881-4e85-8881-61de76c1b603 SUCCESS por origem GitHub, sem patch; esse build não é aceito como imagem OCI imutável.

Detalhes: [COMPOSICAO-EVIDENCIAS.md](COMPOSICAO-EVIDENCIAS.md). Próximo concreto: preparar proveniência de imagem de release e adaptador de plataforma por digest; depois composição isolada com leitura restrita de banco/plataforma em HOMOLOG. Bootstrap continua production_eligible=false; não ativar publicador ou promover o recibo real antigo.

## 04/12/2026 — HOMOLOG: entrega e recibo assinado confirmados

Segundo ensaio real `f047864f7c01b3c7ee785e47`, observado no painel às16:03:31 (America/Sao_Paulo): desafio observado, resposta no aplicativo, ACK do envio `device` e ACK da resposta3. Resultado: **entrega entre contas confirmada e assinatura Ed25519 do recibo confirmada**, novamente conferidas após recarregar a página. O resultado verde aguarda o commit de auditoria no coletor. Não foi executado reinício adicional para ensaiar persistência do recibo assinado em produção; o reinício continua coberto por testes sintéticos. O primeiro resultado de entrega foi recuperado do banco após a implantação de ajuste do pin.

| Componente HOMOLOG | Revisão executada | Deployment Railway |
| --- | --- | --- |
| WA-Probe-Peer | `5355833fbd89455683710e72838f9fd58118ad98` | `052e63d2-f464-42ab-bfab-83aedc15bf48` SUCCESS |
| WA-Homolog | `82769f6c1223ea8045e23b5aa22b665cbd27c2d3` | `71b7c753-a881-4e85-8881-61de76c1b603` SUCCESS |

Peer usa snapshot `homolog/snapshot-recibos-5355833`; app mantém snapshot `homolog/snapshot-recibos-82769f6`. Não mover os snapshots. `HOMOLOG_PEER_EXPECTED_REVISION` foi ajustada à revisão testada/real do peer; chave pública e fingerprint foram conferidas pelo deployment Railway exato e permaneceram iguais: `b70ec22e96510306c57fbe8be61cd3652a872974e6496e995104ab7673a76a56`. A chave privada não foi lida nem transportada. Log seguro do peer após o segundo teste: `peer.receipt_state/ack_identity_verified`, sem identidades ou conteúdo.

Correção do ACK por LID: o Baileys6.7.24 expõe `senderLid`/`senderPn` em `Utils/decode-wa-message.js` e o ACK direto usa `key.remoteJid` em `Socket/messages-recv.js`. Agora o nonce fresco associa o LID ao remetente esperado, inclusive PN com senderLid; ACK usa o mesmo replyId/fromMe e conversa comprovada. Alternativamente consulta apenas o mapa existente da conexão, quando disponível. PN contraditório, grupo, conversa ausente, lookup falho/tardio e nonce substituído continuam recusados; no máximo duas consultas de LID e estados fixos deduplicados por ensaio. Não relaxar a validação para aceitar ACK sem identidade.

Validação da correção5355833:27 testes locais finais peer/probe/assinatura aprovados. [CI peer47401012510](https://github.com/arrobajunior/WA-Arroba/actions/runs/47401012510), job145279130731 SUCCESS:84 testes/zero falhas/skips, imagens e boot sintético isolado. [CI PostgreSQL47401012425](https://github.com/arrobajunior/WA-Arroba/actions/runs/47401012425), job145279263199 SUCCESS:64 testes existentes,179 PostgreSQL aprovados/1 opcional da suíte ignorado; o ensaio real descartável de TCP/TLS/permissões/concorrência/dump-restore foi executado separadamente e passou, sem skip. Run anteriorb821f92 foi substituído por esta revisão final; não usá-lo para deploy.

Foram iniciados dois ensaios nesta etapa, com nonces diferentes, protegidos pelo limite4/24h e cooldown. Primeiro4af8d16c2c794ba4d2909b42: entrega passou/assinatura pendente, preservado sem assinatura retroativa. Segundo acima: entrega e assinatura passaram. Nenhuma repetição automática de envio incerto, desconexão ou renovação de QR. Volumes, usuários e sessões foram preservados.

Conferência final: HOMOLOG sem mudanças pendentes; produção permanece no deployment `4963ee6a-ce0b-45e4-86be-48dff1d0a116` SUCCESS, sem patch e com volume preservado. Escopo do recibo continua `peer_events_only/release_eligible=false`: esse marco comprova a coleta/validação dos eventos da ponta, não digest/deployment/processamento do aplicativo. Próximo concreto: compor atestação independente completa do artefato, implantação e processamento do app; depois integrar publicador ao painel com aprovação Master vinculada à imagem exata. Não habilitar publicação ou produção com base neste recibo parcial. Código e evidências na [PR #6](https://github.com/arrobajunior/WA-Arroba/pull/6).

## 04/12/2026 — Primeiro ensaio com assinatura: entrega passou, recibo pendente

Implantação autorizada pelo usuário exclusivamente em HOMOLOG. Peer2bcbc1f3-d678-4ebc-bbfd-9963d1c25d0f e painel15ef40a3-ae6d-48f0-a530-b7f31dc09922 SUCCESS, ambos no código82769f6c1223ea8045e23b5aa22b665cbd27c2d3; volumes e sessões preservados. Chave pública Ed25519 conferida no log de deployment exato e fingerprint recomputada: b70ec22e96510306c57fbe8be61cd3652a872974e6496e995104ab7673a76a56. Pins públicos cadastrados no app; chave privada não lida nem transportada.

Ensaio real4af8d16c2c794ba4d2909b42: desafio observado, resposta no aplicativo, ACK do envio device/3 e ACK da resposta3; entrega entre contas confirmada. Recibo continuou pendente até o fim da janela. NÃO homologar assinatura nem liberar produção por esse resultado. Painel consultou e confirmou o CI47397478076 da revisão implantada.

Revisão do código identificou ausência de associação do ACK por LID ao LID comprovado pelo desafio ou ao mapa Signal da própria conexão. Correção preparada: correlaciona o mesmo replyId/fromMe/ACK3-5 com identidade esperada, recusa PN conflitante/grupo/conversa ausente, limita consultas e descarta resolução tardia de nonce vencido/substituído. Diagnóstico usa somente estados fixos deduplicados, sem JIDs, telefones, conteúdo ou chaves. Local:82 testes direcionados passaram antes da última regressão de conflito;26 testes finais peer/probe/assinatura passaram. CI remoto da correção ainda pendente; próximo implantar só peer corrigido, conferir mesma chave pública, ajustar revisão esperada no painel e repetir ensaio dentro de4/24h sem reenviar resultado incerto. Produção e publicação seguem bloqueadas.

## 04/12/2026 — Coletor validado; implantação HOMOLOG pendente

Código `82769f6c1223ea8045e23b5aa22b665cbd27c2d3`, [PR #6](https://github.com/arrobajunior/WA-Arroba/pull/6). Local:245 aprovados/zero falhas/1 opcional ignorado. CI [peer47397477976](https://github.com/arrobajunior/WA-Arroba/actions/runs/47397477976) SUCCESS (77 testes, builds e boot isolado); CI [PostgreSQL47397478076](https://github.com/arrobajunior/WA-Arroba/actions/runs/47397478076) SUCCESS (suítes, builds, TLS/permissões/concorrência/dump-restore real descartável, inclusive o caso opcional local). UI sintética aprovada.

Patch Railway `b0b8a33b-169d-499f-b5df-0e23cf4a0ee6` preparado e revisado em HOMOLOG: somente WA-Probe-Peer, snapshot `homolog/snapshot-recibos-82769f6` no SHA acima e ativação de recibos pendentes. Não houve aplicação, chave real, mensagem ou alteração de variável ativa. Produção continua no deployment4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS/sem patch.

Próximo: confirmação específica para implantar peer em HOMOLOG, conferir chave pública pelo deployment Railway correto, fixá-la e implantar painel testado; depois um novo ensaio autorizado nos números exclusivos dentro do limite. Preservar volumes/sessões. Não habilita release/produção. Plano e identificadores em [COLETOR-RECIBOS.md](COLETOR-RECIBOS.md).



## 04/12/2026 — Coletor de recibos e painel preparados

Branch preparacao/coletor-recibos: leitura do recibo assinada vinculada ao ensaio, pin público exclusivo de configuração HOMOLOG, validação Ed25519/nonce/revisão/IDs/tempo, persistência privada e revalidação após reinício preparadas. Painel distingue assinatura da entrega; API somente leitura não recebe chave ou prova do navegador. Assinatura não aparece confirmada antes do commit de auditoria. Evento público do peer permite provisionar o pin via logs do deployment Railway correto, sem ler chave privada ou confiar na ponteHMAC.

Guia: [COLETOR-RECIBOS.md](COLETOR-RECIBOS.md). Testes locais e UI sintética aprovados; CI novo em conferência. Nenhum deploy, variável, chave real ou envio WhatsApp alterado. Depois dos testes, preparar patch revisável exclusivamente de HOMOLOG e obter confirmação específica de implantação antes de aplicar. Produção e automação completa permanecem bloqueadas.


## Validação final dos recibos — 04/12/2026

Revisão236479ed7014197caf1b8bd81c98901acdc36804, branch preparacao/recibos-peer:102 testes locais aprovados/zero falhas/skips. CI47350553305/job145101688383 SUCCESS:67 testes remotos, builds peer/painel, recusa de ativação implícita, boot sem rede/raiz somente leitura/UID1000, sessão exclusiva, chave sintética0600, metadados públicos e recibo nulo sem eventos passaram; nenhuma etapa pulada. Prova: https://github.com/arrobajunior/WA-Arroba/actions/runs/47350553305 .

Código para revisão em PR5: https://github.com/arrobajunior/WA-Arroba/pull/5 . Não houve deploy, variável, chave real, mensagem ou alteração de sessão em HOMOLOG/produção. PEER_RECEIPTS_ENABLED continua não ativado nos serviços reais por esta etapa. O novo recibo só atesta eventos do peer e não habilita release. Próximo concreto: composição confiável para fixar chave/contexto e coletar o recibo no painel; depois preparar implantação específica em HOMOLOG e novo ensaio dentro do orçamento. Nenhuma necessidade de novo token do usuário nesta preparação.


## 04/12/2026 — Assinatura de eventos WhatsApp preparada

Nova branch preparacao/recibos-peer. Contrato e signer Ed25519 da ponta independente, armazenamento exclusivo/0600 da chave, leitura autenticada de recibo/chave pública e validação com pin externo preparados. Ativação desligada por padrão; nenhum deploy, chave real, variável ou WhatsApp alterado.101 testes locais aprovados/zero falhas/skips; CI com builds e boot sintético sem rede em conferência.

O recibo atesta apenas eventos próprios do peer, com release_eligible=false. Não afirma digest/deploy/ACK do aplicativo/processamento no banco e NÃO substitui a atestação completa do verificador de release; regressão confirma essa recusa. Chave pública recebida pela ponteHMAC não pode ser confiada automaticamente. Detalhes e próximo passo em [RECIBOS-PEER.md](RECIBOS-PEER.md). Após CI: composição confiável/pin/coletor e só então implantação específica de HOMOLOG/novo ensaio. Não assinar retroativamente o teste antigo nem ativar automação completa.


## Validação final — vínculo automático resolvido em 04/12/2026

Build47346261105/job145086640874, revisão494422357250faa1f2da24bcf0452138d2d29d47, SUCCESS; verificador independente47346758390/job145088375861, revisão7fb742ab6bb48c121aa04147ebbec79b89c25a3c, SUCCESS.17 testes no builder +3 no verificador passaram, sem etapas puladas;20 testes locais também passaram. Assinatura, identidade do builder, digest, origemCI/fonte e pacote privado/sem vínculo foram verificados independentemente. Metadados reais finais: visibility=private,owner=arrobajunior,repository=null.

Imagem atual verificada: ghcr.io/arrobajunior/wa-arroba-homolog-private@sha256:ded3c49757dd6ff1b26f84c7cad0dc54027dbfff7ac229397bd41bd138c4c4b2. Nenhuma intervenção manual no pacote foi necessária. Credencial de registro package-only impediu o vínculo automático documentado para GITHUB_TOKEN; este último mantém somente packages:read e a identidade OIDC/atestação. Builder pode rodar nos gatilhos restritos da política, preservando todos os gates. Esta seção substitui a pendência antiga de desvinculação manual; os runs com falha permanecem históricos.

Fontes: https://github.com/arrobajunior/WA-Arroba/actions/runs/47346261105 e https://github.com/arrobajunior/WA-Arroba/actions/runs/47346758390 . A imagem continua homolog_bootstrap/production_eligible=false, sem novo teste real WhatsApp ou deploy em qualquer ambiente. Ainda falta compor candidato sobre a produção vigente, recibos WhatsApp assinados, adapters de leitura, broker separado, aprovaçãoMaster autenticada e retorno monitorado. O verificador desta prova ainda fixa explicitamente cada digest/run/builder em código; não é a composição operacional completa. Não ativar AUTOMATION_ENABLED nem promover a branch inteira. Próximo passo concreto: assinatura de recibos na ponta independente de WhatsApp, com chave fora do aplicativo/IA/candidato e sem transformar o relatórioHMAC existente em atestação de release.


## 04/12/2026 10:43 Brasília — Build sem vínculo confirmado

Run47346261105/job145086640874 na revisão494422357250faa1f2da24bcf0452138d2d29d47 terminou SUCCESS.17 testes da política/provisionador/workflow passaram no CI; preflight, identidade/escopos do token, build/push, metadados privados/sem vínculo imediatamente após publicação, assinatura OIDC e checagem final de assinatura/metadados passaram. Digestsha256:ded3c49757dd6ff1b26f84c7cad0dc54027dbfff7ac229397bd41bd138c4c4b2, fonte5be21940 fixa. Não houve unlink manual, mudança de visibilidade ou de acesso nesta rodada. Isso confirma operacionalmente a correção do vínculo usando PAT no registro e GITHUB_TOKEN sem packages:write.

Verificador independente atualizado para o digest/run/builder novos exatos; não escolhe sua origem a partir do recibo baixado.20 testes locais aprovados,zero falhas/skips. Nova CI independente ainda em conferência. Automação completa e publicação de produção continuam pendentes; imagem segue homolog_bootstrap/production_eligible=false. Sem deploy ou mensagem real.


## 04/12/2026 — Causa do vínculo automático localizada e correção preparada

A documentação oficial confirma que publicar com GITHUB_TOKEN vincula automaticamente o pacote ao repositório do workflow: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry . Remover apenas a label source não evita esse mecanismo. Inspeção dos actions fixados não encontrou configuração para desligar esse vínculo no token de workflow.

Builder passa a autenticar o registro com PRIVATE_GHCR_PUBLISH_TOKEN, token clássico package-only já cadastrado pelo usuário. Identidade/escopos são revalidados antes do login; token não entra em build-args, contexto da aplicação ou ambiente dos steps de build/assinatura. Docker recebe a credencial pelo action oficial de login e a biblioteca Sigstore reutiliza a autenticação do registro. GITHUB_TOKEN do job tem packages:read (não write) e mantém id-token/attestations:write para assinatura OIDC/repositório. Verificador segue somente leitura. Essa mudança é uso do mesmo token, pacote e permissão de publicação já autorizados, sem concessão nova ou alteração Railway.

Adicionada leitura estrita de metadados entre push e assinatura; preflight e pós-assinatura continuam exigindo pacote privado/sem vínculo/dono fixo. Assim o ensaio indica em qual fronteira uma divergência aparece, sem unlink automático nem relaxar o gate. Gatilho restrito à branch/arquivos do builder preparado para validar a correção.20 testes locais passaram,zero falhas/skips; YAML e diff conferidos. Execução real ainda pendente; manter falhas anteriores e não apresentar correção como confirmada antes da imagem/assinatura/verificador remoto passarem. Nenhum deploy ou novo envio WhatsApp.


## Validação final — 04/12/2026

CI47344869974/job145081819417 na revisão9e2c495c1bd64166b7d2f534aead7773e63a9b01 terminou SUCCESS:3 testes de política/fixação do workflow, download do recibo do builder original, autenticação packages:read, assinatura Sigstore/identidade/ref e metadados privados/sem vínculo passaram. Diagnóstico confirmou novamente owner=arrobajunior,visibility=private,repository=null.18 testes locais aprovados,zero falhas/skips. Prova: https://github.com/arrobajunior/WA-Arroba/actions/runs/47344869974 .

Imagem de bootstrap real privada assinada e verificada: ghcr.io/arrobajunior/wa-arroba-homolog-private@sha256:3323f50df19d0ca6ac2ed6f6559faa2b979831c746481c40d64d73fe93f35b2b. Continua production_eligible=false. Build automático bloqueado pela pendência de vínculo recriado durante publicação; unlink manual foi necessário nesta rodada. Nenhum deploy ou mudança de variável Railway realizado; produção e HOMOLOG seguem nas revisões anteriores. Próximo trabalho é resolver esse vínculo no builder e compor prova de candidato/recibos WhatsApp assinados/adapters/broker/aprovação/retorno. Não habilitar automação completa com esta imagem de bootstrap.


## 04/12/2026 — Imagem privada e assinatura verificadas independentemente

Verificador47344176666/attempt2/job145080284112 SUCCESS em revisãof7ce9c5f327d7e65d4d36e923a3ee7fcf9f8f7bc. Todas as etapas passaram, inclusive criptografia com identidade/revisão/ref fixadas e política adicional de digest/fonte/metadados. PACKAGE_METADATA confirmou name=wa-arroba-homolog-private,type=container,visibility=private,owner=arrobajunior,repository=null. Digest verificado sha256:3323f50df19d0ca6ac2ed6f6559faa2b979831c746481c40d64d73fe93f35b2b; fonte5be21940f6eb833dfd02e6f4d7ad4633b607f9e0; builderb6fb95764f594ca75199d484bb6bb5b596f59917/run47343715419/attempt1. Artefato de evidências15846557618/digestsha256:27948abf33101abf17867dc8be7197d63c39fa0d5e3798b3dc917884b5c33726 (retenção7dias).

Causa observada da reprovação anterior: pacote privado, mas repository=arrobajunior/WA-Arroba reapareceu durante a rodada; etapa exata que criou o vínculo não foi isolada. A UI confirmou Inherit access from source repository DESMARCADO, dono somente e Actions WA-Arroba Write. Removido apenas vínculo de origem pela UI; depois reconferidos privacidade, Actions Write, ausência de Codespaces e de vínculo. Não houve mudança de visibilidade, concessão Admin, exclusão ou alteração de imagem/sessão. O verificador foi reexecutado somente leitura, sem rebuild.

Preservar builder47343715419 FAILURE e verificador47344176666/attempt1 FAILURE; attempt2 aprovado não reescreve esses resultados. Este bootstrap continua production_eligible=false e não autoriza release. Para evitar novos builds que dependam de desvinculação manual, gatilho push do builder removido novamente; permanece workflow_dispatch, sujeito às restrições do GitHub. Resolver reintrodução de vínculo antes de automatizar o builder; não relaxar a política de pacote.

Regressão adicional garante que workflow independente fixa imagem/digest/run/builder/ref e só possui permissões de leitura.18 testes locais aprovados, zero falhas/skips; a nova revisão do teste ainda precisa de CI. Nenhum deploy foi feito. Railway reconsultada: produção app4963ee6a/SHA971135d, HOMOLOG appfaa8e5bb/SHA4f79ced, ambosSUCCESS nos deploys anteriores. Próximo: candidato de produção com atestação própria, recibos WhatsApp assinados, adapters/broker/aprovação autenticada/retorno; leitura privada pela Railway e implantação dessa imagem ainda NÃO configuradas.


## 04/12/2026 — Build privado assinado; política final interrompida

Run47343715419/job145077828445 (builderb6fb95764f594ca75199d484bb6bb5b596f59917) construiu/publicou/assinou digestsha256:3323f50df19d0ca6ac2ed6f6559faa2b979831c746481c40d64d73fe93f35b2b. Checagem final interrompeu com IMAGE_PACKAGE_MUST_BE_PRIVATE; run FAILURE preservado. O código exige privacidade, dono e ausência de vínculo; o erro sozinho ainda não identifica qual campo divergiu. Não declarar pacote público nem validação integral sem diagnóstico.

Verificação independente preparada para esse digest/run/builder exatos, sem rebuild e apenas permissões read de Actions/packages/attestations. Diagnóstico limitado a nome/tipo/visibilidade/dono/repositório; não recebe PAT nem imprime credenciais.17 testes locais aprovados; execução remota dessa conferência pendente. Sem deploy.


## 04/12/2026 — Acesso Actions autorizado e nova imagem privada preparada

Após pedido específico de Read/Write somente no pacote, Arroba autorizou «pode dar andamento». Interface GitHub confirmou WA-Arroba em Manage Actions access com papel Write, sem Admin; pacote permaneceu privado e Codespaces sem concessão. Essa confirmação resolve a pendência registrada anteriormente.

Builder passa ao pacote privado preexistente wa-arroba-homolog-private, usando apenas GITHUB_TOKEN temporário; PAT de provisionamento não entra no build/verificador. Preflight e pós-build exigem dono fixo, tipo container, visibilidade private e ausência de vínculo ao repositório. Removida label org.opencontainers.image.source para preservar isolamento. Fonte HOMOLOG5be21940 e CI47169114945 continuam fixas; nenhum código de app alterado. Gatilho de build limitado à branch infra/imagem-homolog e aos arquivos da política/builder, agora após provisionamento privado confirmado; não há deploy.

17 testes locais aprovados, zero falhas/skips; YAML e diff conferidos. A nova execução real de imagem/assinatura ainda está pendente; não reaproveitar digest/assinatura da imagem pública nem chamar esta preparação de release aprovado. Após o build, fixar sua identidade/digest no verificador independente somente leitura. Produção, serviços e sessões de HOMOLOG preservados.


## 04/12/2026 10:20 Brasília — Pacote privado criado e confirmado

Run47342698839/job145074369028, revisão63bd7fd02c343de2b797798e75249c5beb4a5500, SUCCESS. Oito testes do provisionador no CI passaram; autenticação real validou identidade arrobajunior e escopos exclusivos de pacotes. API confirmou name=wa-arroba-homolog-private/type=container/visibility=private/repository_linked=false, created=true, tagbootstrap-47342698839-1 e production_eligible=false. Publicado somente marcador estático, sem código de aplicativo. Não usar esse marcador como prova de release ou imagem executável.

Interface GitHub de settings confirmou pacote privado e apenas o proprietário em Manage access, sem repositório em Manage Actions access. Seleção WA-Arroba preparada no diálogo Add Repository, mas NÃO enviada. Concessão ao workflow é mudança de acesso e aguarda confirmação do usuário para permitir Read/Write apenas nesse pacote, sem Admin, sem acesso Codespaces, sem herança pública e sem credencial Railway. URL: https://github.com/users/arrobajunior/packages/container/wa-arroba-homolog-private/settings .

Próximo: após autorização, aplicar acesso Actions do WA-Arroba com papel Write, conferir privacidade, adaptar builder/verificador ao destino privado e executar nova imagem/atestação de HOMOLOG. A etapa atual não altera workflow de imagem legado, não implanta app, não toca banco/volume/sessões nem envia WhatsApp.


## 04/12/2026 — Provisionamento privado preparado

Arroba confirmou criação do token clássico com permissões de pacotes e cadastro do secret PRIVATE_GHCR_PUBLISH_TOKEN no GitHub Actions. Valor não recebido/lido. Nova branch infra/provision-private-package prepara workflow restrito a essa branch e pacote fixo wa-arroba-homolog-private. O token somente entra na etapa de provisionamento, após testes; identidade e escopos são verificados por API, rejeitando repo/delete e outros escopos.

Publicação inicial contém apenas marcador estático FROM scratch, sem fonte da aplicação, vínculo/label de repositório ou elegibilidade de produção. Metadados privados/sem vínculo são exigidos após a criação; pacote existente público/vinculado interrompe antes de escrever. API só GET; nenhuma mudança de visibilidade, exclusão, permissão ou Railway. Credencial Docker fica fora do contexto de build, em diretório temporário removido ao encerrar; subprocessos não recebem tokens no ambiente. Push incerto não é repetido.

Validação local:17 testes aprovados/zero falhas/skips (8 de provisionamento incluindo CLI com Docker/API sintéticos;9 de política/verificador anteriores); YAML e diff conferidos. Execução real ainda pendente. Próximo: conferir resultado privado real, conceder acesso mínimo ao builder/verificador e então atualizar destino e validar nova imagem de HOMOLOG. O workflow de imagem anterior continua bloqueado e não aponta ao novo pacote. Nenhum deploy da aplicação ou novo teste WhatsApp nesta preparação.

# Continuidade operacional — WA-Arroba

Atualizado em 04/12/2026 (horários de Brasília). Leia este arquivo, README.md, HISTORICO.md e ROADMAP.md antes de alterar o projeto. O histórico tem registros anteriores; este resumo identifica o estado mais recente e as pendências.

## Retomada conferida — 04/12/2026

A sequência de trabalho é **preparação → HOMOLOG → aprovação Master da imagem exata → produção**. Esta revisão é documental: não aplica deploy, variáveis ou mudanças em sessões. Consulte [RETOMADA-2026-12-04.md](RETOMADA-2026-12-04.md) para a comparação entre GitHub, Railway e pendências.

- O segundo número já foi pareado. O ensaio entre contas `b37cdb074918ef3275fbd586` terminou `delivery_verified`, com ACK nas duas direções em 03/12. Não repetir o pareamento ou o teste por causa de notas históricas abaixo.
- Railway reconsultada em 04/12: app HOMOLOG `faa8e5bb` / SHA `4f79ced421408e4005839122de6ea162093b28f5`; peer `6ef09313` / SHA `edf8d78dfeb269ef791b531be8b7c03322318b79`; app produção `4963ee6a` / SHA `971135dff273060dbaab8124231a782b25a50c44`; todos com status de deploy SUCCESS. Isso não é um novo ensaio funcional de WhatsApp.
- Build e assinatura da imagem de bootstrap ocorreram, mas os runs `47173905664` e `47174649714` falharam. A verificação independente passou na assinatura e falhou na política de privacidade do pacote. Não apresentar essas execuções como aprovação integral.
- Bloqueio atual: pacote privado separado, sem herança pública; o secret `PRIVATE_GHCR_PUBLISH_TOKEN` ainda depende de confirmação do usuário. Ele não está ligado ao workflow atual. Não enviar valores ao chat.
- Depois: acesso mínimo ao pacote, nova imagem e verificação independente em HOMOLOG; recibos WhatsApp assinados; adapters do verificador; broker separado; aprovação Master autenticada; retorno monitorado e ensaio completo. A automação completa continua pendente.

## Registros anteriores

As seções a seguir preservam evidências e pendências de cada etapa. Para o ponto atual, prevalece o resumo de 04/12 acima e o relatório vinculado.

## Objetivo em andamento

Detectar incidentes coletivos de WhatsApp, diagnosticar, preparar correções em HOMOLOG isolado, executar testes, registrar evidências e solicitar ao Admin Master autorização da versão exata antes de publicar em produção. A automação completa ainda NÃO está operacional.

## Estado comprovado

- Produção: app WA-Arroba permanece no SHA `971135dff273060dbaab8124231a782b25a50c44`, deploy `4963ee6a-ce0b-45e4-86be-48dff1d0a116` SUCCESS. Branch `preparacao/postgresql`. Não usar main/Dockerfile legado SQLite para esse serviço.
- HOMOLOG: branch `homolog/central-ia`, Dockerfile.homolog e scripts/start-homolog.mjs. App e banco próprios, PostgreSQL privado com TLS validado, role restrita, volume e chave exclusivos.
- Painel: https://wa-homolog-homolog.up.railway.app/ exige login. Nunca ler ou publicar senhas, cookies ou tokens. Usuário entra pelo formulário seguro.
- Instância exclusiva `6abb881f` conectada por QR; recuperação após reinícios foi confirmada. Número de teste fica somente em HOMOLOG_TEST_PHONES, não publicá-lo aqui. Contador mostrou um registro em02/12, sem inspeção do conteúdo/ACK; ainda não é uma homologação de envio/recebimento por revisão.
- OpenAI: OPEN_AI_KEY cadastrada diretamente pelo usuário em HOMOLOG; diagnóstico real fictício concluído em01/12 às18:13:03. Limites1/hora e4/24h; resumo técnico sem conversas, números ou credenciais. Não repetir teste para contornar orçamento.
- Plano de demonstração `6e9b597064e06edd832428d6`, vinculado ao diagnóstico `54e85a11719ca9e68d8d1cf3`: checklist pendente e aprovação proibida por ser simulação.
- Release-flow registra planos/decisões no ledger existente. Autorização exige Master, manifesto de SHA/digest/base/prazo e evidências completas de testes. Verificador independente e publicador ainda não estão configurados; aprovação real fica bloqueada. Não há endpoint para declarar testes aprovados pelo navegador/IA.

## Trabalho de CI mais recente

Workflow `.github/workflows/postgres-rehearsal.yml` inclui homolog/central-ia e preparacao/postgresql, com Actions oficiais fixadas por SHA e conteúdo somente leitura. Roda testes sintéticos, imagens e ensaio descartável PostgreSQL/TLS/permissões/restauração. Na branch HOMOLOG valida também build e recusa de boot sem contexto isolado. Artefatos contêm somente testes sintéticos; image-ID não é artefato de produção.

O painel consulta a API pública GitHub com repositório/workflow/branch/revisão/tentativa fixados e cache2min. Consulta administrativa tem sessão/Host/CSRF/corpo vazio, sem aceitar URLs ou resultados do navegador. Observação de CI NÃO preenche o manifesto final nem habilita produção.

- SHA inicial `2f3a3c6d16a5b8273792dcd22dee5e26449062cb`, deploy `f461de44-d867-4fd1-8201-8485df0649f7` SUCCESS. CI `46884366381` falhou no BMP porque faltava FFmpeg no runner:63/64testes legados passaram. As imagens de runtime já tinham FFmpeg. Etapas posteriores não executadas.
- Correção `89145d85b1bdbbb303718e4506cfab29f03cd349` instala FFmpeg no CI e distingue etapa não executada de reprovada. Deploy HOMOLOG `ac1ddc11-aa8d-4460-9545-ae71c5c9028f` SUCCESS. CI `46885245807` cancelado por demora na preparação (ver atualização abaixo); execução completa ainda pendente.
- Validação local: suíte PG148aprovados/1Dockeropcional ignorado antes da inclusão do testeHTTP final;6testes do observador/HTTP aprovados,9direcionados incluindo BMP aprovados. UI com PG sintético validada em390/680/1440px, incluindo textos longos/escape e simulação bloqueada. Não confundir isso com o resultado do CI/Docker real.

## Próximos passos concretos

1. Implementar executor isolado para alterações propostas pela IA, com escopo de arquivos/recursos restrito e sem credenciais ou dados de produção. CI de cada revisão deve concluir antes de considerar evidência.
2. Integrar teste real por revisão em HOMOLOG: inicialização saudável, envio com ACK e recebimento no número exclusivo. O contador atual não substitui essa validação.
3. Integrar verificador independente que autentique origem/revisão e reúna as evidências completas; não aceitar relato da IA ou declaração arbitrária de navegador como prova.
4. Preparar broker separado de publicação/rollback. Revalidar SHA base vigente, digest de artefato publicável, prazo, testes e autorização Master imediatamente antes de agir. Credencial de produção não fica no executor nem no app que a IA pode editar.
5. Levar notificação/aprovação ao painel de produção apenas depois de testes e autorização de deploy dessa integração. Não publicar esta branch inteira em produção sem revisão.
6. Investigar falhas reais de webhook/descriptografia: observabilidade segura por instância está somente em HOMOLOG. Não apagar wa_keys nem reenviar mensagens de entrega incerta. O logger não corrige a causa dessas falhas.

## Identificadores de infraestrutura

Projeto Railway `aaa52ca9-db93-4190-8841-62ce4971395c`, conta Primary.

| Recurso | ID |
|---|---|
| Ambiente PRODUCTION | 256c6883-7180-42fc-882b-493fd89691a9 |
| App WA-Arroba produção | 8f52ce78-cb2b-4c56-89f5-2253f7c14e57 |
| PostgreSQL produção | 85c4534e-96a5-4dda-be5a-4fe89c6a15fb |
| Watchdog produção | 2b2f88dc-6898-425e-ae4d-1fed14cc668b |
| Ambiente HOMOLOG | a85be781-cc85-4f7d-91f5-da9d00c7c417 |
| App WA-Homolog | 7648aac8-b2b6-4411-8e15-5bb79b894a2b |
| Banco WA-Homolog-DB | 022ad7d8-cc13-4e2a-888b-92e59f55f1d4 |

Preservar volumes, usuários, instâncias e chaves. HOMOLOG tem allowlist de destinatários e webhooks bloqueados; SMTP/S3 ausentes; guard e auto-recovery desligados; restauração de sessão e diagnóstico habilitados. Não copiar segredos de produção. Certificado TLS de HOMOLOG vence em30/05/2027; planejar rotação antes.

## Referências

- Código: https://github.com/arrobajunior/WA-Arroba/tree/homolog/central-ia
- Detalhes: HOMOLOG-IA.md e POSTGRESQL.md.
- Incidente original: WhatsApp retornou405 em massa com protocolo antigo; guard de produção trata essa classe conhecida com canário, filas suspensas e recuperação gradual. Isso não garante recuperação de qualquer incidente e não concede à IA publicação sem aprovação.

### Limite da preparação do runner — 02/12/2026
CI46885245807 foi cancelado explicitamente após cerca de8min de instalação, com log parado no download da libflite de13,6MB no mirror regionalus-west-2.ec2.archive.ubuntu.com. Cancelamento pedido e confirmado na UI GitHub; não houve falha de WhatsApp/produção associada. Workflow agora usa mirror oficial HTTPSarchive.ubuntu.com quando o runner aponta para o mirror regionalEC2, mantém assinaturas e validação de certificados, limita conexões/retries e a preparação a5min. Reutiliza FFmpeg se presente e cancela CI antigo da mesma branch quando chega nova revisão de código. YAML e bash-n aprovados. Nova execução desta alteração ainda a confirmar. Não afirmar CI completo enquanto isso.

### Fontes temporárias explícitas para CI — 02/12/2026
Deploy36a89e99c6748fc956d212e87a1c48e3b1895c7d confirmado SUCCESS (da0fd0d3-f724-4618-a78d-aa7e70d90d40). CI46886963402 encerrou por timeout de5min na preparação; log ainda mostrava mirror regionalEC2. A substituição condicionada ao arquivo ubuntu.sources não alcançou a configuração efetivamente usada pelo runner; não afirmar que passou a usar mirror oficial nessa tentativa. Corrigido workflow para passar diretamente ao APT uma lista temporária de fontes oficiais HTTPSnoble/main/universe/updates/security, chave de assinaturaUbuntu explícita e diretório vazio de sourcesparts, sem alteração global do runner nem desativação de TLS/assinaturas. Limite5min mantido. YAML/bash-n válidos; aguardando nova execução. Autorização continua bloqueada, produção não alterada.

### CI completo e painel validados — 02/12/2026,10:13 Brasília
SHA1c90f0067840b895489401332e4f6d84f4886755 implantado em HOMOLOG: deploy5b33f20f-6c86-46f8-95c8-b75964749c4b SUCCESS. Workflow46888382116/job143485492792 concluídos SUCCESS:64/64testes legados; suíte PG149aprovados/zero falhas/1opcional ignorado; testeTCP/TLS/Docker real executado separadamente1/1aprovado. Builds PG/HOMOLOG e bloqueios de boot aprovados, assim como banco descartável/permissões/ownership/concurrency/dumprestore. Fontes APT temporárias explícitas resolveram o bloqueio do mirror do runner. Artefatohomolog-ci-evidence id15607392506,11306bytes, digestsha256:9a0ea3d627b8c38b9952c508a555ccb2eda0d273b4762b15958854a699efc650, expira09/12/2026; trata-se de evidências sintéticas do CI, NÃO de artefato publicável de produção.
Painel real confirmou SHA correto e CI aprovado para essa execução, com seis etapas aprovadas, observação auditada e persistida após navegar. Dashboard real após todos os deploys:1instância/1conectada,0envios/0nafila,1registro no contador; sem envio de mensagem por este agente e sem consultar conteúdo ouACK. Plano de simulação segue checklistpendente/sem autorização; não preencher manifesto com a observação de CI. Não houve chamada adicional à OpenAI. Produção reconsultada: mesmoSHA971135dff273060dbaab8124231a782b25a50c44/deploy4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS.
Próximo: executor isolado de alterações propostas pela IA; coleta real de envio/ACK/recebimento em HOMOLOG; verificador independente de evidências por revisão; broker restrito de publicação/retorno e notificação/aprovação em produção. Nenhum desses passos deve ser descrito como já operacional. Fontes de prova: https://github.com/arrobajunior/WA-Arroba/actions/runs/46888382116 e painelHOMOLOG AdministraçãoGeral→IAehomologação. Commits somente documentais não exigem redeploy.


### Preparação do executor e publicador — 02/12/2026
Checkpoint separado na branch `preparacao/executor-ia`, diretório `automation/`. Núcleos de proposta limitada de código, criação de branch candidata, consulta de CI, deploy fixado por ambiente, persistência/auditoria e autorização Master por manifesto foram preparados e passaram em18testes sintéticos locais. Código não está importado nos serviços e não houve deploy ou ativação. A branch está fora do gatilho push do workflow; CI remoto deste checkpoint ainda não executado.

Faltam composição dos serviços isolados e suas credenciais GitHub/Railway, sandbox para candidatos, prova real de ACK/recebimento por revisão, integração de notificação/aprovação e monitoramento/rollback após deploy. Tokens de consumo OpenAI não são credenciais GitHub/Railway; usuário esclarecido, valores ainda não cadastrados. Serviços separados e schemas/roles ainda não criados. Não afirmar que basta cadastrar chaves para ficar100%pronto. Detalhes e limitações em `automation/README.md` nessa branch.


### Local para credencial GitHub preparado — 02/12/2026
Criado serviço vazio `WA-Reparo` (`f8ab18bf-7f27-41f8-899e-0abaf73e428e`) exclusivamente no ambiente HOMOLOG do projeto existente. Sem repositório/imagem, deploy, domínio ou volume; nenhum código executando. Variáveis locais ao serviço: `GITHUB_TOKEN` inicialmente vazio e `AUTOMATION_ENABLED=false`, sem redeploy. Usuário informou ter gerado token GitHub e recebeu orientação para cadastrá-lo diretamente em Variables desse serviço; valor NÃO recebido, lido nem validado pelo agente. Não sobrescrever GITHUB_TOKEN ao retomar. Para verificar cadastro, consultar apenas presença/nome ou teste autenticado sem exibir o segredo; list_variables revela valores e deve ser evitado.

Este registro atualiza a pendência anterior: WA-Reparo já existe como local de configuração; WA-Publicador ainda não existe. Executor não está operacional, tokens Railway ainda pendentes, assim como composição/isolamento/WhatsApp real/verificação independente/aprovação/monitoramento/rollback. Produção e serviços de HOMOLOG existentes não foram alterados. Próximo passo do usuário: abrir WA-Reparo → Variables → editar GITHUB_TOKEN → colar chave gerada → salvar. Não conectar fonte nem habilitar execução enquanto os bloqueios técnicos não forem resolvidos.


### Bootstrap de acesso do WA-Reparo preparado — 02/12/2026
Usuário informou cadastro das credenciais GitHub e Railway HOMOLOG no serviço separado; nomes GITHUB_TOKEN/RAILWAY_HOMOLOG_TOKEN conferidos sem ler os valores. Na branch preparacao/executor-ia, implementado runtime de conferência autenticada de leitura: GitHub autenticado/referência fixa e projectToken Railway restrito ao projeto/ambiente antes de consultar WA-Homolog. Dockerfile.repair contém somente esse bootstrap, sem engine/planejador/escritores/publicador. AUTOMATION_ENABLED=false obrigatório; ativação recusada. HTTP mínimo health/ready sem comandos administrativos; diário próprio em volume, sem PII/segredos,0600/sync/hashchain,8MiB/falha interrompe. Preparação de volume root baixa paraUID1000 antes das chamadas. Não é ledger imutável e não substitui futuro PostgreSQL de controle.

Validação local:19testes de automação +7do observador de CI aprovados, incluindo8novos testes de contexto, escopo, sigilo, persistência e HTTP. Workflow repair-readiness.yml preparado para ensaio Docker sem rede/credenciais, também com volume root. CI e deploy reais desta revisão ainda não confirmados. Próximo: conferir CI, provisionar volume exclusivo, conectar fonte fixada no WA-Reparo e validar relatório real. Produção/WA-Homolog/DB não devem ser redeployados. Ainda faltam fila operacional, isolamento de candidatos, prova WhatsApp real, verificador independente, aprovação, publicador e monitoramento/rollback. Chaves não bastam para considerar automação completa pronta.


### WA-Reparo: CI aprovado, implantação aguardando autorização — 02/12/2026, Brasília
Revisão preparada `0bb1075505b5bd955df365b447e06432945512d5`, branch `preparacao/executor-ia`. CI46934946985/job143653917786 SUCCESS:19testes de automação +7do observador aprovados, build Docker minimalista (inclui8testes de acesso durante o build), recusa de contexto ausente/ativação prematura, container sem rede/credenciais reais/raiz somente leitura, volume próprio e queda de privilégios de root paraUID/GID1000 aprovados. Execução anterior46934770420 também passou. Prova: https://github.com/arrobajunior/WA-Arroba/actions/runs/46934946985 . Isso valida o bootstrap de leitura, não o fluxo completo de reparação nem WhatsApp real.

WA-Reparo tem GITHUB_TOKEN e RAILWAY_HOMOLOG_TOKEN cadastrados pelo usuário; nomes conferidos sem leitura dos valores. Validação autenticada real ainda NÃO ocorreu: serviço nunca iniciou. Bootstrap só consulta GitHub/escopo Railway/HOMOLOG; não contém escritores, engine operacional, planejador ou publicador. AUTOMATION_ENABLED=false obrigatório, sem OpenAI ou credencial de produção no serviço. Diário operacional local0600/sync/encadeamento de hashes em volume exclusivo; não substitui futuro ledger PostgreSQL de controle. Nenhum domínio público criado.

Railway/HOMOLOG: patch staged `44643a67-9bcf-4d86-8894-b21de17b5378`,20mudanças apenas no WA-Reparo e novo volume `wa-reparo-auditoria` (`56690437-4844-4325-a1d2-3de56ab52364`,500MB,us-east4-eqdc4a,/app/data). Fonte fixada noSHA acima, Dockerfile.repair e start-repair, health/health, restartON_FAILURE3, limites0.25GB/0.25CPU; variáveis novas PORT3210/RAILWAY_RUN_UID0 eAUTOMATION_ENABLEDfalse. UID0 serve apenas à preparação do volume; processo baixa para1000 antes de HTTP/credenciais, comprovado emCI. Arquivo railway.repair.json removido: ferramenta rejeitou opção railwayConfigFile porque Config as Code está depreciado; configuração foi preparada diretamente no serviço. Não houve alteração dessa tentativa rejeitada de configuração.

ATENÇÃO: accept-deploy foi bloqueado pela revisão automática de aprovação. Motivo informado: pedido anterior era preparar sem subir, e a revisão exigiu confirmação explícita deste deploy específico emHOMOLOG. Não contornar comCLI, GraphQL, fonte live, outra ferramenta ou operação indireta. Usuário deve aprovar concretamente iniciar WA-Reparo emHOMOLOG com automação desligada antes de tentar aplicar o patch. Fonte/volume/configuração estão somente staged; latestDeployment doWA-Reparo continua null. Reconferir inventário antes de aceitar: não aplicar mudanças de outros serviços eventualmente acrescentadas pelo usuário.

Produção reconsultada após o bloqueio:SHA971135dff273060dbaab8124231a782b25a50c44/deploy4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS. WA-Homolog permanece deploy5b33f20f-6c86-46f8-95c8-b75964749c4b SUCCESS; DB7fd74390-3925-45fb-a6b2-4d333d92c661 SUCCESS, zero mudanças staged nesses dois serviços. Não redeployá-los para iniciar oWA-Reparo.

Próximo: obter aprovação desse deployHOMOLOG; reconferir patch; aplicar somente se autorizado; esperar SUCCESS e verificar relatório seguro de acesso. RailQL retorna indisponível para a conta: não habilitar feature sem necessidade; depois usar UI de logs ouCLI autorizado como fallback, sem ler variáveis/cookies/segredos. Consulta de runs com head_sha retornou vazia apesar de run real aprovado; prova foi obtida pela lista pública de runs +jobs/steps doID correto, conferindoSHA. Não declarar falha deCI por uma consulta filtrada vazia.

Após acesso validado ainda faltam: runtime de fila com isolamento e persistência próprios, execução segura de candidatos, ACK/recebimento real por revisão, verificador independente, notificações/aprovaçãoMaster, publicador separado e monitoramento/rollback. Não prometer sistema100%pronto ou correção automática de toda mudança doWhatsApp.


### WA-Reparo implantado e credenciais de leitura validadas — 02/12/2026,14:57 Brasília
Após a pergunta explícita sobre iniciar apenasWA-Reparo emHOMOLOG, usuário respondeu «sim, pode dar andamento». Esta autorização resolve o bloqueio de aprovação registrado anteriormente para este deploy. Patch44643a67-9bcf-4d86-8894-b21de17b5378 reconferido:20mudanças sóWA-Reparo e seu volume; aplicado por accept-deploy sem contorno. Deploy04e12d66-7934-4eff-99f4-51cb082127ca SUCCESS,1réplica online, sem falhas/avisos, nenhum trabalho pendente. Volume500MB56690437-4844-4325-a1d2-3de56ab52364 ativo em/app/data; nenhum domínio público.

UI do Railway → Deploy Logs conferida com sessão existente, pois RailQL não está habilitado. Registro service.started/sequence1 em2026-12-02T17:57:52.258Z confirmou automation_enabled=false. Registro access.checked/sequence2 em17:57:52.854Z confirmou report.ok=true, GITHUB_AUTH_READ_OK e RAILWAY_HOMOLOG_READ_OK. GitHub autenticado e leitura da referência homolog/central-ia f1c1472c4c8cdf464062676b9dedfbbd1e58bccc; Railway projectToken conferiu projeto/ambiente e leu revisão estável1c90f0067840b895489401332e4f6d84f4886755/deploy5b33f20f-6c86-46f8-95c8-b75964749c4b. Nenhum segredo/identidade/conversa lido ou exposto pelo agente. Acesso de escrita NÃO foi testado; não criar candidatos/publicações com base apenas nessa leitura. Diário sincroniza em disco antes de emitir essas linhas.

Observação de revisão para futura promoção: configuração source.commitSha está em0bb1075505b5bd955df365b447e06432945512d5, mas metadata do primeiro deploy e variável runtime indicaram92bd23c3a86bf75a5cc5825bb35091a11806d5aa. Esse commit foi conferido: muda somente os quatro arquivos de documentação, preservando o código testado noCI46934946985 (26testes e imagem aprovados). Não fazer novo deploy somente por essa diferença documental. Antes de habilitar publicação de candidatos, validar a versão realmente construída por evidência independente e tratar divergências; source.commitSha sozinho não é prova suficiente de qual revisão a plataforma informa/exec portou. Este bootstrap não executa reparos nem produção.

Produção novamente conferida e inalterada:971135dff273060dbaab8124231a782b25a50c44/deploy4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS. Painel eDB deHOMOLOG seguem os mesmos deploys anteriores5b33f20f-6c86-46f8-95c8-b75964749c4b e7fd74390-3925-45fb-a6b2-4d333d92c661, ambosonline. Não houve chamadaOpenAI, envioWhatsApp, criação de branch candidata ou publicação emprodução.

Próximo trabalho: transformar núcleos de preparação em executor de tarefas com store isolado e entrada autenticada; sandbox deCI/candidatos; coletor real deACK/recebimento; evidências independentes por revisão; notificação/aprovaçãoMaster; publicador separado e acompanhamento/rollback. Reparos automáticos continuam desligados e indisponíveis no bootstrap. Não pedir novamente autorização para este deploy já concluído nem solicitar novamente as chaves. Não confundir validação de leitura/inicialização com automação completa operacional. Fonte do relatório observado: https://railway.com/project/aaa52ca9-db93-4190-8841-62ce4971395c/service/f8ab18bf-7f27-41f8-899e-0abaf73e428e?environmentId=a85be781-cc85-4f7d-91f5-da9d00c7c417&id=04e12d66-7934-4eff-99f4-51cb082127ca#deploy .


### Fila de conferências e acompanhamento preparados — 02/12/2026
Implementada fila inspection_only no ledger PostgreSQL existente (sem migração), vinculada a diagnósticos concluídos,2tarefas/24h,deduplicação,reserva transacional,claim exclusivo2min,resultado sem repetição automática e autoria de admin/WA-Reparo. Conferência bem-sucedida permanece bloqueada pelos passos de isolamento/WhatsApp/verificador/publicador; não registra release.verified nem aprova produção. Criar tarefa de diagnóstico existente não chama OpenAI novamente.

WA-Reparo preparado para consumir status/claim/result por HTTPS no domínio fixo deHOMOLOG,assinaturaHMAC de segredo próprio/método/caminho/corpo/timestamp/nonce e mensagens limitadas8KiB. Não recebe banco/sessões/conversas/telefones. Rotas não aceitam URLs,patches,testes aprovados,decisões ou deploys. Flag REPAIR_INSPECTIONS_ENABLED separada; AUTOMATION_ENABLED=false obrigatório. Inicialização do painel recusa flag de conferências fora deHOMOLOG exato. Status repetidos/consulta de fila vazia não inundam auditoria. Credenciais GitHub/Railway existentes não foram lidas ou alteradas.

Painel AdministraçãoGeral→IAehomologação tem card deworker/fila/autoria/horários/histórico/bloqueios. Testes locais:suítePG156aprovados/zero falhas/1Dockeropcional ignorado antes de incluir novo teste de contexto do runtime; testes direcionados de contexto/runtime+acesso23/23passaram;6novos testes de fila/assinatura/HTTP aprovados; UI comPGsintético em390/680/1440 sem overflow,comXSS/abas/rascunho preservados e tarefa bloqueada exibida. Estes são ensaios sintéticos; não provam execução emRailway nem envioWhatsApp real. CI/deploy/ensaio da integração ainda pendentes nesta revisão.

Próximo: CI das duas revisões; cadastrar segredo deponte exclusivo em variáveis apenas deWA-Reparo/WA-Homolog, ativar apenasconferências, fixar fontes e implantar somenteessesdoisserviçosHOMOLOG; validar tarefa real do diagnóstico sintético existente, sem nova chamadaOpenAI nem mensagemWhatsApp. Preservar banco/volumes/número de teste. Reparos/candidatos/publicação continuam pendentes/desligados; produção não deve ser alterada. A fila de reparação completa ainda exigirá execução isolada e evidências independentes.


### Fila e painel: dois CIs aprovados, novo deploy aguardando aprovação — 02/12/2026
Código do painelHOMOLOG `35b644ceca1c0d3c4a49cc53ac55d6fcc67ee2cc`: workflow46937340260/job143662314739 SUCCESS, incluindo testes legados/PG, imagensPG/HOMOLOG, bloqueios deboot e ensaio real TCP/TLS/permissões/restauração. Código doWA-Reparo `c920c441729f58f664bee5fd3e1a2d0ac41135a5`: workflow46937369183/job143662397443 SUCCESS, incluindo testes de automação/ponte/fila/HTTP e imagem sem rede/rootdrop. Provas: https://github.com/arrobajunior/WA-Arroba/actions/runs/46937340260 e https://github.com/arrobajunior/WA-Arroba/actions/runs/46937369183 . Não repetir testes completos sem nova falha/mudança. A conferência ainda NÃO foi executada noRailway.

PatchHOMOLOG `fc63d74a-62dd-45af-a22a-641b4a793a88`,12mudanças staged:6apenasWA-Homolog e6apenasWA-Reparo. Fontes preparadas fixadas nosSHAs acima. Novo REPAIR_BRIDGE_SECRET foi gerado e cadastrado diretamente por ferramenta em variáveis locais dessesdoisserviços, sem exibir o valor, sem ler credenciais existentes e sem sharedvariables. NÃO regenerar/sobrescrever esse segredo ao retomar; ele já está staged nos dois lados e os valores não devem ser lidos. REPAIR_INSPECTIONS_ENABLED=true staged emambos; AUTOMATION_ENABLED=false mantido noWA-Reparo. Nenhuma alteração em banco, volume, SMTP, destinatários ou produção.

accept-deploy bloqueado pela revisão automática: o pedido geral «legal, de andamento» não foi aceito como confirmação explícita deste novo deploy de DOIS serviços (painelHOMOLOG+WA-Reparo). A autorização anterior era para o bootstrap doWA-Reparo isoladamente, já concluído. NÃO contornar o bloqueio por CLI, GraphQL, reconexão live, deploy individual ou outra ferramenta. Próximo passo: solicitar aprovação explícita de atualizar WA-Homolog eWA-Reparo somenteHOMOLOG para testar a fila, mantendo reparos/produção desligados. Após aprovação, reconferir patch e aplicar; não solicitar novamente aprovação para o mesmo conjunto já autorizado.

Estado confirmado após o bloqueio: WA-Homolog ainda5b33f20f-6c86-46f8-95c8-b75964749c4b; WA-Reparo ainda04e12d66-7934-4eff-99f4-51cb082127ca; DB7fd74390-3925-45fb-a6b2-4d333d92c661,zero mudanças. Código/segredo/flags novos ainda staged, não implantados. Teste real pendente: painel mostra nova fila,worker envia relatórioassinado, enfileirar apenas diagnóstico sintético existente54e85a11719ca9e68d8d1cf3 (sem novaOpenAI), verificar queued→checking→blocked com autoria/horários e bloqueios corretos. Não declarar envioWhatsApp/testesreais/correção/produção aprovados. Preservar número de teste pareado e toda persistência.

Notas para continuidade: arquivos locais inspection-ui-check.mjs e/tmp/wa-queue-tree.json são apenas harness/intermediário, não publicar; printsvalidados em390/680/1440 comPGsintético. A fila atual é sóconferência deacesso; reparação completa ainda depende de sandbox,candidato,testesWhatsApp e verificador/publicador independentes. Fonte/pin versusmetadatadeploy precisam continuar sendo confrontados antes de qualquer promoção.


### Fila implantada e conferência real concluída — 02/12/2026, 15:26 (Brasília)

O usuário respondeu **“autorizo”** à implantação conjunta de WA-Homolog e WA-Reparo. O bloqueio anterior desta etapa foi resolvido por essa autorização explícita. O patch `fc63d74a-62dd-45af-a22a-641b4a793a88` foi reconferido (12 mudanças, somente os dois serviços) e aplicado com accept-deploy. Não houve contorno da revisão.

- **WA-Homolog:** deploy `762663cb-ccc2-411f-b5bb-ef5db19e1a46`, SUCCESS, uma réplica online. Revisão informada: `bc3ba9e14d05ee1835ee44c208b3025fcae4b9db`.
- **WA-Reparo:** deploy `e697e942-40a9-4535-966d-4fff3b3e1235`, SUCCESS, uma réplica online. Revisão informada: `47192a9d3c4bc95a37862646d3fff1fd27ff1240`.
- **Banco HOMOLOG:** mesmo deploy `7fd74390-3925-45fb-a6b2-4d333d92c661`; nenhum schema, volume ou credencial de banco alterado. Sem trabalho staged/applying pendente.
- **Produção:** novamente conferida, permanece em `971135dff273060dbaab8124231a782b25a50c44`, deploy `4963ee6a-ce0b-45e4-86be-48dff1d0a116` SUCCESS.

Os SHAs informados pelos deploys são filhos documentais dos SHAs testados nos CIs 46937340260 (painel `35b644ceca1c0d3c4a49cc53ac55d6fcc67ee2cc`) e 46937369183 (worker `c920c441729f58f664bee5fd3e1a2d0ac41135a5`). Os commits filhos foram consultados: alteram somente README/HISTORICO/ROADMAP/CONTINUIDADE, preservando o código aprovado. O painel identifica a revisão informada pelo runtime; ainda não foi feita uma consulta de CI para esse SHA documental. Não marcar evidências finais como aprovadas nem ignorar a divergência de revisão antes de uma futura publicação.

#### Prova da integração

No painel real, com a sessão administrativa já existente, Administração Geral → IA e homologação mostrou fila habilitada e relatório assinado do worker registrado às **15:25:14**, com os dois acessos aceitos. Foi usado o diagnóstico sintético já existente `54e85a11719ca9e68d8d1cf3`, sem clicar em “Testar diagnóstico” e sem nova chamada OpenAI.

Tarefa criada: `890a40773415931625a88565`. Eventos persistidos e observados na UI:

1. Registro 28, `repair.task_queued`, **15:25:17.229**, autoria **Arroba · HOMOLOG**.
2. Registro 29, `repair.task_claimed`, **15:26:14.089**, autoria **WA-Reparo**, revisão do worker vinculada ao claim.
3. Registro 30, `repair.task_completed`, **15:26:14.948**, autoria **WA-Reparo**, relatório `ok=true`, `GITHUB_AUTH_READ_OK` e `RAILWAY_HOMOLOG_READ_OK`. A revisão de WA-Homolog e seu deployment ID corresponderam ao novo deploy acima.

O estado terminal permaneceu **blocked**, apresentado como **“Acessos conferidos · correção ainda pendente”**, com os quatro bloqueios: isolamento de alterações, teste real de envio/recebimento, verificador independente e publicador com aprovação Master. Não foi gerado release.verified, aprovação de produção ou correção fictícia. Claim IDs, assinatura e segredo não aparecem no histórico público da tarefa.

Após navegar para Visão geral e voltar, o resultado e os eventos permaneceram. Visão geral confirmou **uma instância exclusiva, uma conectada, zero envios e zero mensagens na fila**; contador histórico permaneceu em um. Não consultar conteúdo da mensagem nem tratar esse contador como prova de ACK/recebimento. A sessão de teste foi preservada após o deploy. Não houve envio WhatsApp por este agente.

#### Continuidade

A fila **de conferências técnicas** está operacional em HOMOLOG; a fila de reparação de código completa ainda não está. `REPAIR_INSPECTIONS_ENABLED=true` nos dois serviços, segredo da ponte já configurado e validado: **não ler, regenerar ou pedir novas chaves**. `AUTOMATION_ENABLED=false` continua obrigatório; a imagem do worker não contém o planejador/escritor/publicador.

Próximo trabalho: isolamento de execução e ambiente descartável de candidatos sem credenciais do painel/publicador; coleta autêntica de ACK e recebimento; verificação independente de código/artefato e revisão efetivamente construída; publicação/rollback com decisão Master. O número exclusivo já está pareado. Não repetir a tarefa de simulação nem chamar OpenAI novamente sem necessidade: ela já comprova a ponte e a persistência. Não solicitar novamente autorização para a implantação desta mesma etapa já concluída; produção continua fora dessa autorização.

Fonte observada: https://wa-homolog-homolog.up.railway.app/#general-admin → IA e homologação. O navegador ficou nessa área para revisão do usuário.


## Isolamento de candidatos em preparação — 02/12/2026

Preparados Dockerfile.candidate e workflow candidate-sandbox: execução não privilegiada, sem rede externa, sem credenciais/volumes do atendimento, raiz somente leitura, limites de CPU/memória/processos/tempo e saída. O candidato só pode modificar quatro arquivos permitidos; workflow, dependências e executor permanecem protegidos. Observador externo confere workflow imutável, revisão, branch e todas as etapas da tentativa mais recente; CI antigo ou autoteste do executor não aprova um candidato.

Validação local inicial: 241 testes aprovados, zero falhas e um ensaio PostgreSQL/Docker opcional ignorado; após novos testes, 24 testes de automação e 3 limites de saída/tempo aprovados. Docker indisponível localmente: execução real do novo isolamento ainda será acompanhada no Actions. Isto não comprova entrega WhatsApp nem habilita publicação. AUTOMATION_ENABLED=false preservado; nenhum deploy, sessão, banco ou produção foi alterado nesta preparação.

Arroba escolheu usar o mesmo número exclusivo de HOMOLOG (final9612) com outro pareamento e autorizou substituir a conexão atual se necessário. Essa autorização se limita ao teste; ainda não foi desligada a sessão existente, criado serviço peer ou gerado novo QR. Próximo: comprovar sandbox Docker no Actions; preparar pareamento independente e desafio real de ida/volta com evidências autenticadas; concluir verificador/artefato e publicador com aprovação Master. Não declarar automação completa.


## Retomada e correção do ensaio isolado — 03/12/2026

O Actions disparou após a consulta anterior: run46948121141, commit8a2cf2971aa6b05c6e0d2913d36822e167c88038. Build Docker, gate de escopo, limites externos e canário passaram. Resultado da suíte no contêiner:244 aprovados,1 falha,1 ignorado (ensaioPostgreSQLreal opcional). Falha precisa: teste existente de fechamento de imports não encontrou Dockerfile.postgres dentro da imagem; não era queda do WhatsApp nem falha de produção. A receita candidata agora copia Dockerfile e Dockerfile.postgres como arquivos de leitura para esse teste. Nenhum teste foi removido ou afrouxado. Acrescentado limite de logsDocker8MiB, mantendo coletor16MiB e demais restrições; observador fixa o blob atualizado do workflow. Validação local:15 testes runtime,5 escopo/observador e3 limitesPython aprovados; YAML/bash válidos. Novo Actions ainda precisa ser conferido antes de declarar o isolamento aprovado.

Run46948121300 do bootstrap somenteleitura passou para o mesmo commit; não confundir esse resultado com a suíte isolada nem com testeWhatsApp. Em03/12, a Railway confirmou os mesmos deploys deHOMOLOG: painel762663cb-ccc2-411f-b5bb-ef5db19e1a46,worker e697e942-40a9-4535-966d-4fff3b3e1235,DB7fd74390-3925-45fb-a6b2-4d333d92c661; todosSUCCESS e nenhum staged. Nenhum deploy novo foi realizado nesta retomada.

Próximo: acompanhar novoCI da correção, validar fluxo em branch candidata controlada e observador contra resultado real. Depois implementar peer privado com persistência própria e pareamento pelo painel Master para o número de teste final9612. Arroba autorizou substituir só a conexão de teste se necessário; até aqui ela não foi desligada, não há novoQR e não houve envio real. AUTOMATION_ENABLED=false preservado. Publicador independente, artefato realmente construído, aprovação Master e rollback continuam pendentes; não marcar a automação completa como pronta para produção.


### Ajuste do driver de logs e dependência ws — 03/12/2026

CI47097200203 (18d182ef2dc8a94c3488e61447e115d266d9a786) construiu a imagem e validou as restrições, mas o Docker recusou iniciar: driver local habilita compressão por padrão e não aceita max-file=1 nessa combinação. Trocado somente o driver para json-file com rotação8MiB/1arquivo, verificada externamente por docker inspect, mantendo sem rede/sem privilégios/sem escrita na raiz/sem credenciais e todos os limites. Não se tratou de erro no aplicativo nem de uma sessão WhatsApp. NovoCI necessário.

O npm audit encontrou uma dependência transitiva vulnerável: ws8.22.0, GHSA-37g9-w4hg-h9qr (esgotamento de memória por respostas Pong; não há evidência de exploração neste sistema). Atualização manual e restrita do lock para ws8.23.1, dentro do intervalo já aceito por Baileys6.7.24; comparação confirmou somente node_modules/ws alterado no lock, sem mudar package.json/Baileys. npm audit depois da atualização:zero vulnerabilidades conhecidas. Fonte: https://github.com/advisories/GHSA-37g9-w4hg-h9qr . A atualização está só na preparação; NÃO foi aplicada em produção nem no appHOMOLOG. Suíte completa local após atualização ainda está sendo concluída; resultado e CI precisam ser registrados antes de promoção.


## Sandbox validado e pareamento independente preparado — 03/12/2026

CI47097818368, commit aa04e29954ded1d46d1fc926687a8435e715b6bc: SUCCESS para o sandbox Docker; bootstrap47097818455 tambémSUCCESS. Foram corrigidos o fechamento dos arquivos de teste e a configuração do driver de logs. Suíte local após ws8.23.1:245 aprovados,zero falhas,1 ensaioPG-Dockerreal opcional ignorado; npm audit:zero vulnerabilidades conhecidas. Esse é autoteste da infraestrutura de testes, NÃO uma correção de IA nem provaWhatsApp. Observador de candidatos só aceita a receita revisada, a branch/revisão exata e todas as etapas; ensaio antigo d8cb6f9 usa receita anterior e não deve ser promovido.

Preparado WA-Probe-Peer (serviço08a24b04-6cfe-4dca-a7e7-140c64f1fca4) SOMENTEHOMOLOG, ainda staged no patchf70254b8-3463-4a6b-bf7b-899b2d28c60e. Código de pareamento apenas: nenhuma API de envio e nenhuma alteração automática. SessãoAES256GCM com chave nova no volume próprio, escrita atômica/fsync, permissões0600/0700, recusa perda/corrupção sem regenerar chave, travaOSflock contra processos concorrentes, bootstrap descarta root antes da rede/credenciais. Só aceita contextoHOMOLOG/serviço exatos, versãoWA explícita e número de teste permitido. Não copiar wa_keys/master.key/sessões de atendimento. Console da dependência é silenciado no processo separado; logs técnicos projetados não incluem mensagens/QR/chaves.

Peer não terá domínio/TCPpúblico. PainelHOMOLOG fala com alvo interno fixo por requisições e respostasHMAC com segredo exclusivo/nonce/prazo; não reutiliza segredo doWA-Reparo nem recebeGitHub/Railway/OpenAI/DB/SMTP/S3. Admins podem ver estado; apenasAdminMaster pode pedir conexão e visualizarQR. Pedido é auditado com autoria e resultado, semQRCode/telefone completo/segredo no histórico. Consultas deQR não geram registro a cada poll. Interface em AdministraçãoGeral→IA e homologação, modal com imagem responsiva e consulta limitada a2min. Pareamento recusa número diferente; logout/sessão substituída exigem revisão, reconexões recuperáveis são limitadas. Serviço restaura apenas a própria sessão já pareada; volume novo ficaidle até pedidohumano.

Validação direcionada local:36 testes de autenticação/assinatura/isolamento de credenciais/persistência/controleMaster/CSRF/runtime, todosaprovados; JS/YAML/bashválidos. Novo workflowpeer-readiness prepara builds reais das imagenspeer/painel e smoke semrede/semroot com credenciais fictícias, travaexclusiva e encerramentoSIGTERM. Esses novos builds/CI e deploy ainda estão PENDENTES nesta gravação. NenhumQR novo, envio ou desconexãofoi executado. A autorização do Arroba para substituir a sessãofinal9612 continua limitada ao número de teste.

Próximo: conferir CIs de candidato,peer e app; provisionar volumeprivado/configurar referência do telefone/protocolo e segredo da ponte; implantar APENAS novopeer e painelHOMOLOG, mantendoWA-ReparoAUTOMATION_ENABLED=false e produçãointacta. Só depois pedir leitura do novoQR peloMaster. O serviço é pairing_only: desafio real de ida/volta, coleta independente deACK, ambiente descartável de candidatos, artefato construído, publicador/rollback e aprovaçãoMaster de produção continuam porimplementar. Não declarar automação completa nem entrega só porquepareou.


## Pronto para aprovação do deploy de pareamento — 03/12/2026

Código testado: peer/executor f31ff5cf39c86ee5c3dff670ff1704152e6b481a e painelHOMOLOG01c81c52c2de46a8ad7a5ba6555d3d97ce02daa0. Conferidos por run E por etapas dos jobs: sandbox47099928074/job144230693205 SUCCESS; peer47099928604/job144230695453 SUCCESS; bootstrap47099928090 SUCCESS; app/PostgreSQL47100026019/job144231035891 SUCCESS. Testes e builds reais, smoke de processo não-root/semrede/lockexclusivo e testePG/TLS concluídos. Isso NÃO comprova envioWhatsApp nem autoriza produção.

PatchHOMOLOGf70254b8-3463-4a6b-bf7b-899b2d28c60e:26 mudanças, não destrutivas. Cria WA-Probe-Peer08a24b04-6cfe-4dca-a7e7-140c64f1fca4 e volume próprio967e0e38-6e19-41b9-9354-bf7dc3437448 (500MB,/app/data,us-east4-eqdc4a); atualiza apenasWA-Homolog7648aac8-b2b6-4411-8e15-5bb79b894a2b. DB eWA-Reparo não são alterados. Peer: Dockerfile.peer/CMDstart-probe,health/health,timeout180s,limite1vCPU/500MB. Variáveisnovas staged; segredoPEER_BRIDGE_SECRET jágerado SOMENTE nopeer, painel usa referência. Telefone eprotocolo usam referências aHOMOLOG_TEST_PHONES eWA_WEB_VERSION. NÃO ler/regenerar segredo,não solicitar novaAPIkey. Sem domínio ouTCPpúblico. Configurações adicionais de endpoint privado/overlap/restart ainda usam padrões da plataforma; a travaOS protege contra uso concorrente. Verificar DNS wa-probe-peer.railway.internal após criação.

update-service pelo conector retornou“Service Instance not found” para serviço apenasstaged; após conferir a mesma entidade existente, a UI foi usada sópara staged builderDOCKERFILE,path,health e limites. Nenhum botãoDeploy foi acionado naUI. Read-back do conector confirmou os valores e as duas fontes pinadas acima. Não criar outropeer nem executar create-deployment com recurso duplicado.

accept-deploy foi bloqueado pela revisão automática: a implantação concreta deste NOVO conjunto (novopeer persistente+atualização de painel,26mudanças) ainda não havia sido explicitamente confirmada pelo usuário. Produção fora do escopo não resolveu a exigência. NÃO contornar porCLI,GraphQL,UI,deployindividual ou aplicação parcial. Solicitar aprovação explícita do conjunto preparado; depois conferir novamente patch e fontes e aplicar SOMENTEHOMOLOG.

Estado ao bloqueio: WA-Homolog762663cb-ccc2-411f-b5bb-ef5db19e1a46,WA-Reparo e697e942-40a9-4535-966d-4fff3b3e1235,DB7fd74390-3925-45fb-a6b2-4d333d92c661 continuamSUCCESS; peer não implantado. Produção novamenteconferida:WA-Arroba4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS,sem staged. Nenhuma sessão real foi derrubada,nenhumQRCode novo/WhatsAppsend executado. AUTOMATION_ENABLED=false continua noWA-Reparo. Autorização anterior de substituir a conexãofinal9612 preservada, mas não presumir que substitui a aprovação deste novo deploy.

Após aprovação: conferir CI/patch→accept-deploy→esperarSUCCESSdosdoisserviços→validar API semlogin401,estadoHMACdopeeridle e UI Master responsiva→pedir leituraQRexclusivofinal9612. Sem takeover daRailway necessário: aprovação pode ser textual. Se o usuário precisar escanear oQR exibido no cloudbrowser, preparar a página correta e usar takeover conforme as regras do navegador. Não extrair/logarQR,chave,conteúdo de mensagens ou telefone completo. Não apagar a sessão anterior: só substituir se realmente necessário,como autorizado. Pareamento é apenas a primeira etapa; aindafaltam desafio real de ida/volta,ACKautêntico,verificador,ambiente descartáveldecandidato e publicador/rollback com aprovaçãoMaster.

Esta atualização de continuidade altera só documentação. As fontes pinadas do patch continuam nos commits de código testados acima. SeRailwayinformarSHAdocumentalfilho emruntime, conferir que o diffé sódocumentação e não confundir esseSHA com CIaprovado; problema de atestação deartefato aindaimpede promoçãoautomática.


## Deploy autorizado e concluído — 03/12/2026, 10:11 (Brasília)

Depois de autorizar o painel, Arroba confirmou também a ponta privada e o volume (resposta“pode ser” ao pedido explícito do conjunto). O patchf70254b8-3463-4a6b-bf7b-899b2d28c60e foi reconferido:26mudanças,não destrutivo,sóWA-Homolog+WA-Probe-Peer+volume novo. accept-deploy foi então aceito pela revisão e aplicado; não houve contorno do bloqueio anterior nem nova solicitação de chaves.

- WA-Homolog: deploy9dc6925f-5782-46f4-9ee1-34e7448ffb3d SUCCESS, uma réplicaonline, conclusão10:11:44.972. Revisão informada0be21d9bd6a490824bd6e9c2b256fdfff4a20626; pinconfigurado01c81c52c2de46a8ad7a5ba6555d3d97ce02daa0.
- WA-Probe-Peer: deployf10cb15a-35fc-4d85-90e1-6e7394afff23 SUCCESS, uma réplicaonline, conclusão10:11:41.740. Revisão informadad7fbe5afc883670ec1cd0802aa670bde129b03fc; pinconfiguradof31ff5cf39c86ee5c3dff670ff1704152e6b481a.
- As duas revisões informadas são filhos documentais dos commits de código testados. compare-commits confirmou1commit adicional, apenasREADME/HISTORICO/ROADMAP/CONTINUIDADE/PEER-TESTE. Código das imagens preservado; isso não resolve atestação de artefato para produção.
- Peer privado confirmado: endpointwa-probe-peer, nenhum domínioHTTP/TCP público, regiãoUS-East4, uma réplica, limite1vCPU/500MB. Volume próprio967e0e38-6e19-41b9-9354-bf7dc3437448 live,/app/data,500MB. Healthcheck/health180s. Segredo da ponte jáaplicado; não ler/regenerar.
- BancoHOMOLOG7fd74390-3925-45fb-a6b2-4d333d92c661 eWA-Reparo e697e942-40a9-4535-966d-4fff3b3e1235 continuam mesmosdeploys. WA-ReparoAUTOMATION_ENABLED=false preservado. Ambiente semstaged/applying pendente.
- Produção reconferida e intacta: WA-Arroba4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS; mesmoDB254e77ad-30b4-40ff-a7ac-d40cc2a2ff9d e monitor519a07a3-3cfc-434c-84b7-d8670f47f3f1. Nenhuma mudança staged.

ValidaçãoUI iniciou em https://wa-homolog-homolog.up.railway.app/#general-admin . Sessão administrativa do navegador expirou e a página mostrou formulário de login. Não houve leitura de credenciais doRailway nem logout forçado. A implantação está comprovada, mas o estadoHMACda ponte, o novoQR e a reconexão da sessão de teste anterior ainda não foram verificados após esse deploy. Não afirmar QRdisponível ou WhatsApppareado sópelohealthcheckSUCCESS. Próxima etapa: autenticarMaster pelo fluxo seguro do navegador ou usuárioacessar seu painel; abrirIA e homologação→Ponta independente de teste; verificarstatus,gerarQR e escanear sócom final9612. Caso precise de login, nunca pedir senha no chat. Preservar a sessão anterior; substituição autorizada apenas se necessária.

O deploy desta etapa não precisa ser autorizado de novo. Ainda NÃO houve envioWhatsApp, prova real deida/volta, liberação deIAparacódigo ou publicaçãoemprodução. Opeercontinua pairing_only. Desafio real/ACK/verificador/ambiente descartável/publicador/rollback continuam pendentes.


## 03/12/2026 — ponte privada e QR verificados no painel HOMOLOG

- Login Master concluído e painel acessível. A instância de teste anterior 6abb881f permaneceu conectada; nenhuma sessão de produção foi alterada.
- Na aba IA e homologação, a ponta independente respondeu ao painel com `Aguardando pareamento`, número exclusivo final 9612. A ponte privada assinada respondeu normalmente.
- A ação Master `Conectar número de teste / ver QR` foi executada; a imagem do QR ficou visível no modal. Conteúdo do QR, credenciais e mensagens não foram copiados para documentação ou logs de trabalho.
- Próximo passo: usuário ler o QR pelo WhatsApp exclusivo de teste e conferir estado conectado. Geração do QR não comprova pareamento nem envio/resposta.
- Continua pendente implementar e comprovar desafio real de mensagem/ACK; executor corretivo/publicação automática permanecem inativos. Não apresentar automação completa como pronta.


## 03/12/2026 — recuperação do pareamento de teste

Logs do WA-Probe-Peer: expirações QR/408 entre10:30 e10:41; nova leitura11:11:56 gerou515 (reinício), porém orçamento anterior de reconexões já estava esgotado. Nova tentativa11:14:32 terminou401. Painel mostrou sessão exigindo revisão. Esses registros são da ponta privada em HOMOLOG, não de produção.

Correção preparada: orçamento reinicia em pedido humano; reinício515 tem limite próprio e aguarda persistência das credenciais; eventos de sockets encerrados são invalidados. Sessão401/440 não é apagada automaticamente: novo comando exclusivo Master/CSRF/HMAC permite renovação explicitamente confirmada no painel, arquivando a sessão cifrada anterior, preservando master.key, com limite5arquivos. Não renova sessão conectada, bloqueio por número errado ou dados corrompidos. Registro de auditoria peer.pairing_renewed inclui autoria/resultado, sem QR/segredos.

Testes locais:23 aprovados na primeira suíte (peer/auth/API), teste HTTP Master/CSRF/auditoria de renovação posteriormente aprovado; regressões de orçamento/515/persistência/renovação concorrente aprovadas. CI de imagens/deploy e novo QR ainda pendentes nesta gravação. Nenhuma sessão de produção alterada. Automação completa e desafio real/ACK continuam pendentes.


## 03/12/2026,11:32 Brasília — correção do pareamento implantada

Painel fe118c2740959e98c37195a5d69d205ee3578a1d: CI47125727369/job144321456415 SUCCESS, todas as etapas (imagens e PostgreSQL/TLS real) aprovadas. Peer2235811055d2504d84e3516f4eb189ca7914576b: CI47126061854/job144322671903 SUCCESS, todas as etapas incluindo smoke privado/trava/encerramento. Correção adicional restaura credenciais QR pela identidade `me.id`, porque a biblioteca não usa exclusivamente o flag registered nesse fluxo; regressão local aprovada. Suíte direcionada final peer/auth10aprovados; runtime+peer/auth25aprovados na revisão anterior e HTTPMaster/CSRF/renovação aprovado.

Aplicado patchHOMOLOG19bfcb68-8d3c-4f85-9767-7c900c746ad5,8mudanças de fonte apenas nos dois serviços existentes. WA-Homologadd01af0-3444-4d68-b715-b3bdb243bbba SUCCESS11:32:53.361; peer5e614417-7455-4576-b38e-bb7b108289fc SUCCESS11:32:53.513, ambos1réplica. Banco/WA-Reparo mesmosdeploys; produção4963ee6a-ce0b-45e4-86be-48dff1d0a116 intocada, semstaged/erros. AUTOMATION_ENABLED=false preservado.

UIreal autenticadaMaster confirmou ponteprivada e estado logged_out com botão `Renovar sessão de teste / gerar novo QR`. Clique abriu confirmação `Renovar sessão de teste?`, explicando arquivo cifrado e número exclusivo. A confirmação final `Renovar e mostrar QR` foi deixada para o usuário, junto com a leitura no celular; NÃO afirmar que nova sessão/novoQR/pareamento já ocorreram nesta correção. Próximo: usuário confirmar renovação e escanear final9612; depois conferir conectado e auditoria peer.pairing_renewed. Nenhum envioWhatsApp feito nesta etapa; desafioreal/ACK/verificador/publicador/rollback ainda pendentes.


## 03/12/2026 — pareamento independente confirmado após renovação

Arroba informou conexão concluída. Conferência real no painelMaster, AdministraçãoGeral→IA e homologação→Atualizar conexão, confirmou `Número de teste conectado`, final9612. AbaSegurança confirmou auditoria persistida peer.pairing_renewed em11:35:25, registros78(solicitação) e79(concluída), autoriaArrobaHOMOLOG. Nenhum conteúdo de mensagens, QR ou credenciais foi consultado/copiadopara o histórico.

A sessão anterior de teste6abb881f tem registro77,11:34:49, origemstartup_reconcile: não restabeleceu conexão nos60s de tolerância após reinício; isso é separado do novopeer que está conectado. NÃO afirmar que ambas as pontas estão conectadas. Próximo trabalho: conferir/recuperar só a sessão6abb881f se necessária e implementar coleta real de desafio/ACK/recebimento. Pareamento concluído NÃO comprova entrega nem automação completa. Produção não foi alterada; AUTOMATION_ENABLED=false continua noWA-Reparo.


## 03/12/2026 — segunda ponta do ensaio requer novo QR

Ao prosseguir, painel da instância exclusiva6abb881f confirmou Desconectada/ativa, com token oculto. Ação humana autorizada de reconexão executada peloMaster no botãoConectar/gerarQR; estado mudou para `Aguardando leitura`, com instrução paraDispositivosConectados. A sessão dopeer independente já estava confirmada conectada. Aguardar usuário parear TAMBÉM a instância6abb881f com o mesmo número de teste final9612; não desconectar opeer nem números de atendimento. Ainda não houve envio/desafio/ACK nem implementação do coletor nesta etapa. Nenhum código/deploy/configuração de produção alterado. Após parear: conferir ambas as pontas e implementar desafio restrito/autenticado e evidência de sincronização entre dispositivos da mesma conta, explicitando que isso não prova entrega entre duas contas diferentes.


## 03/12/2026 — duas pontas conectadas e ensaio de sincronização preparado

Após usuário parear a instância6abb881f, UIreal confirmou `Conectada` nessa instância e `Número de teste conectado` nopeer final9612. Token permaneceu oculto; não consultar conversas. Preparado desafio de90s entre dispositivos da MESMA conta: Master inicia pelo painel, peer privado arma nonce aleatório via ponteHMAC, aplicativo enfileira texto fixo pelo transporte normal, peer responde uma única vez no próprio chat e aplicativo confere resposta por ID/corpo/data no banco. Requisições não aceitam destinatário/texto/resultado arbitrário. Até4ensaios/dia, intervalo120s, uma execução ativa. Registro de autoria/revisões/resultado noledger existente; faltaACK fica explícita. Não chama OpenAI nem toca aprovação de releases.

Peer ignora histórico, contatos externos, mensagens fora do nonce/prazo e duplicatas; resposta só ao número exclusivo. Inicialização cancela apenas trabalho de teste ainda na fila, preservando envios incertos e mensagens comuns. Reinício mostra execução interrompida; não reenvia para obter sucesso. Ensaio prova sincronização entre dispositivos, NÃO entrega entre contas diferentes, webhooks ou segurança de uma versão de produção. Verificador/artefato/publicador/rollback ainda pendentes.

Validação local:66testes da suíte direcionada aprovados,zero falhas;3testes adicionais/direcionados de coleta e retomada aprovados após corrigir interceptação excessiva deUPDATE no mock do próprio teste. Falta CI/Docker remoto, deploy SOMENTEHOMOLOG e ensaioWhatsApp real. Nenhum desafio real foi enviado ainda. Produção intacta/AUTOMATION_ENABLED=false noWA-Reparo.


## 03/12/2026 — ensaio implantado; primeira execução incompleta

Peer8cc84fd29adab70cca5ccafc6d9e06d6ec175b4c: CI47153370848/job144420635653 e sandbox47153370934/job144420786331 SUCCESS. App98195a751ebb2f5d6818ab789179e6e0e7fa6fb7: CI47153383037/job144420874020 SUCCESS, todas as etapas/imagens/TLSreal aprovadas. Patch1959e57a-7e4b-4554-affc-cd55e14adaba aplicado sóHOMOLOG. Peer85e1310a-40d9-49e8-bc08-b96f8be363f8 SUCCESS13:47:20.326; app20b9e5e6-6ecf-47cc-8b52-b2c5777df323 SUCCESS13:47:28.259. Metadadosruntime coincidem comSHAs de código. DB/WA-Reparo/produção intactos.

UI confirmou ambas as conexões apósreinício. Ensaio78f410b00238d70bab2fcae4 iniciado13:49:01, autoriaMaster/registro95, terminou90s depois incomplete/PROBE_TIMEOUT: desafio/resposta não observados, sender_ack=pending/peer_reply_ack=0. Consulta limitada à linha da mensagemsintética confirmou Enviada/pending; outras conversas não foram consultadas. NÃO declarar sucesso/entrega nem reenviar essa mensagem. Foi consumido1dos4ensaios/dia.

Preparado ajusteappend recente do próprio desafio: nonce/ID exatos, timestamps/prazo limitados, identidadePN/LID normalizada, wrappers limitados; histórico antigo/contatos externos excluídos. Aplicativo admiteappend SOMENTE da resposta do nonce ativo na instância6abb881f. Contadores agregados/capados dopeer durante ensaio (notify/append/unreadable/exact/self), sem payloads/números/chaves, ajudam diagnosticar ausência deevento/descriptografia; não substituem provaID/nonce/DB.14testes direcionados e teste da fila/append aprovados localmente. NovoCI/deploy/ensaio real dessa alteração pendentes. Automação completa ainda não pronta; não marcar releaseverificado.


## 03/12/2026,14:01 Brasília — sincronização real confirmada, recibos pendentes

Ajuste de recepção publicado: peer820bb6b61c109f12dfe4bc9e6a4c877996ecf735 eapp8685ef830821190ec25362ceca2e5985c1155dfc. CIpeer47156255105/job144430981917 SUCCESS no pai935cce6862d515b5f9245269a754f6a926155748; compare-commits confirmou que o filho820 altera APENASpostgres/transport.test.mjs (assertdeausência: adapterretornaundefined, não null), sem código/runtime da imagempeer. Sandbox47156388182/job144431547610 SUCCESS no820; PG47156398795/job144431548400 SUCCESS no868, todas as etapas de testes/imagens/TLSreal aprovadas. Regressão local14testes e ensaiofila/append passaram após corrigir essa expectativa doadapter no teste.

Patchab1e146d-abb1-472a-80d9-b77ff135bf30 (5alterações de fonte, somenteHOMOLOG) aplicado. Peer787568be-13c2-4142-b97b-c31dcd278f72 SUCCESS14:00:35.311; appbc4fc050-c20a-4472-aa41-26480ca30557 SUCCESS14:00:46.267; ambos1réplica. MesmoDB/WA-Reparo; nenhuma chave nova, sessão removida ou credencial lida. AUTOMATION_ENABLED=false continua noWA-Reparo.

Segunda execução real742af493e2fa0bb2d344e7de: started_at1796317297570/finished_at1796317299163 (14:01:37.570→14:01:39.163). UI confirmou `Sincronização confirmada · recibo pendente`, challenge_seen=true, reply_received=true, sender_ack=pending, peer_reply_ack=0, error=null. Revisões vinculadas app8685ef830821190ec25362ceca2e5985c1155dfc/peer820bb6b61c109f12dfe4bc9e6a4c877996ecf735. Auditoria persistida naabaSegurança: registro102, probe.completed, autoriaArrobaHOMOLOG, resultado/depois completo; solicitação/fechamento separados noledger. Contadorespeer: notify1,append0,unreadable0,exact1,self1. Portanto NÃO atribuir o sucesso especificamente a um eventoappend: a alteração também normalizou identidadeLID/comdispositivo e leitura de wrappers. Mensagem do aplicativo foi correlacionada pelo ID real da fila, não sópelo texto; resposta recebida porID/corpo/data no banco.

Resultado é state=sync_verified_ack_pending/mode=same_account_sync: prova sincronização real entre dispositivos da MESMA conta, sem prova deACK deentrega entre contas diferentes. Nenhum release.verified/manifesto aprovado/publicação emprodução foi gerado. Não limpar primeira tentativa78f410b00238d70bab2fcae4 (incomplete/PROBE_TIMEOUT) nem reenviar mensagens antigas. Foram consumidos2dos4ensaios/24h. Preservar sessões conectadas e evitar novos ensaios sem mudança/necessidade concreta.

Produção reconferida após oteste: app4963ee6a-ce0b-45e4-86be-48dff1d0a116,DB254e77ad-30b4-40ff-a7ac-d40cc2a2ff9d,monitor519a07a3-3cfc-434c-84b7-d8670f47f3f1, todosSUCCESS/online, semstaged/erros. Painel para revisar: https://wa-homolog-homolog.up.railway.app/#general-admin →IA e homologação. Mensagens/QR/segredos/conversas não foram copiados para docs.

Próximos passos: integrar verificador independente de evidências/artefato por revisão; não promover este smoke de mesma conta como entrega independente. Para evidência deentregaentrecontas será necessário segundo número exclusivo e integração controlada, sem reutilizar númerosdeatendimento. Implementar composição do executor/plano restrito com proposta real e ambiente descartável, broker separado com credencial mínima deprodução, aprovaçãoMaster da versãoexata e rollbackmonitorado. Esses passos continuam pendentes: não apresentar automação completa como100%pronta.


## 03/12/2026 — verificador preparado e segundo número de teste

Arroba disponibilizou outro número exclusivo, final7700 (DDI55 inferido do contextoBrasil). Não publicar número completo. Criada peloMaster no painelHOMOLOG a instânciaee1a4603, nomeTeste entrega entre contas ·HOMOLOG, ainda SEMpareamento. Instância anterior6abb881f epeer final9612 foram preservados. Estratégia: nova instância do aplicativo envia do segundo número aopeer que mantém o primeiro número; não re-parear/apagar a sessão dopeer.

Preparado modo cross_account: targetfixo emvariáveisHOMOLOG somente, instância/sender/receiver completos/distintos/allowlistados, origemdoappconferida antes de enfileirar. Peer sóaceita nonce/ID/prazo do remetenteconfigurado, fromMe=false e chatdiretoPN/LID autenticado; resposta sóao remetenteconfigurado. LookupLID assíncrono não permite respostasduplicadas; app admiteappendde resposta somente do nonce/instância ativa. Coleta aguarda recibos>=device nasduasdireções poraté90s; semrecibos fica delivery_ack_pending, não delivery_verified. Compatibilidade com antigo same_account_sync preservada. UI distingue os resultados. Não há destino/texto livre nem autorização deprodução.

Novo núcleo automation/evidence-verifier.mjs, SOMENTEpreparado/testado: exige recibosEd25519 de build/peer com chaves públicas distintasfixadas, artefatoOCIrealporSHA256, workflow/harnessconfiável, CI da últimatentativa, candidato restrito baseado na produção vigente, digest realmente implantado, entregaentrecontas/ACKs e rechecagem debaseline após as leituras. Manifesto vincula hashes das assinaturas, versão, CI, deploys e prazo. Rejeita HMAC compartilhado comapp comoassinatura deprova, git_commit comoartefato, dadossintéticos, sincronizaçãomesmaconta, booleans deHTTP e evidências alteradas/velhas. Sem serviço/chaves/adaptadores reais desseverificador; nãofoi importado noappnem ligado ao release-flow.

Limite concreto: automation/policy.mjs e createPublishEngine antigos ainda usamgit_commit/hashdesource; NÃO ativar nem ligar essesrascunhos àprodução. Faltam build/registrodeimagem comatestação independente, assinatura/proveniênciadosrecibos reais, composição doverificador, candidato sobrebaseprodução comharness externo, brokerOCI/aprovaçãoMaster/rollback. O núcleo novo não torna publicação pronta sozinho. AUTOMATION_ENABLED=false preservado.

Validação local77testes aprovados/zero falhas (verificador, falsificação/escopo/ACK/tempo, provas/ponte/roles/runtime/transporte). Código decontasdistintas e verificador ainda aguardam CI/publicaçãoHOMOLOG/execução real. Antesdeaplicar variáveis: usuário parear final7700 naee1a4603; conferirPN real autenticado, sem inventar/removernono dígito. Então configurar appHOMOLOG_PROBE_INSTANCE_ID, HOMOLOG_PROBE_SENDER_PHONE(PNnovoreal), HOMOLOG_PROBE_RECEIVER_PHONE(PNpeeroriginal); allowlistHOMOLOG_TEST_PHONES comambos. PeerPEER_TEST_PHONE deve referenciar RECEIVER_PHONE ePEER_APP_PHONE deve referenciar SENDER_PHONE — nunca deixar PEER_TEST_PHONE como referência àlista comvírgula. Aplicar fonte+variáveisatomicamente APENASHOMOLOG apósCIe conferência de escopo. Sódepois novoensaio. Nenhum envioentrecontas ocorreu ainda; resultado anterior742af493e2fa0bb2d344e7de continua apenassame_account_sync/ACKpendente. Produção intacta.


### 03/12/2026 — Relógio do manifesto e preparação entre contas

A CI bootstrap da revisão 5865ee0 falhou em MANIFEST_INVALID: duas leituras sucessivas do relógio podiam produzir validade superior a uma hora por 1 ms. O manifesto agora captura um único instante; a restrição de validade foi preservada. Teste de regressão com relógio incremental passou (12 testes da suíte; a execução ampla anterior passou 45 testes). Nova CI deve ser conferida antes de deploy. A instância HOMOLOG ee1a4603 foi criada para o segundo número exclusivo (final 7700), ainda aguardando QR. Nenhum envio entre contas ou deploy novo realizado nesta etapa; produção intacta e executor automático desligado. O núcleo independente evidence-verifier está preparado somente em preparacao/executor-ia; integração, assinaturas operacionais e publicação OCI continuam pendentes.


### 03/12/2026 — Orçamento do sandbox e segundo pareamento

O painel confirmou ee1a4603 conectado ao número exclusivo final 7700, preservando 6abb881f e a ponta privada final 9612. CI PostgreSQL 47162716054 e bootstrap 47162702970 passaram. O sandbox 47162703091 terminou com um processo de teste morto por SIGKILL (transport-ownership), sem falha de asserção; pressão de memória é hipótese, não causa comprovada. O runner passa a executar um arquivo por vez, mantendo limites de memória/CPU/tempo, isolamento e todas as verificações; a nova CI deverá confirmar o resultado. Configuração cruzada e fontes estão preparadas no patch HOMOLOG 0fc66c60-8467-43f3-81bf-6975fd626b53; nenhum deploy foi aplicado ainda. Produção permanece online e intocada.


### 03/12/2026 14:38 (Brasília) — Entrega real entre contas confirmada

HOMOLOG: patch 0fc66c60-8467-43f3-81bf-6975fd626b53 aplicado somente em WA-Homolog e WA-Probe-Peer; banco e WA-Reparo preservados. App deploy faa8e5bb-8ef2-445c-99d3-16a5288bfc17 SUCCESS, revisão 4f79ced421408e4005839122de6ea162093b28f5. Peer deploy 6ef09313-38b1-43d5-9d10-efa5a91cb0d6 SUCCESS, revisão REAL edf8d78dfeb269ef791b531be8b7c03322318b79 (confirmada tanto nos metadados Railway quanto no recibo do peer). Atenção: fonte configurada ainda aponta commitSha 5865ee0; o deploy efetivo usou a cabeça edf8d78. Não confiar só na configuração/pino: conferir revisão e artefato efetivos antes de aprovar qualquer publicação. Esta divergência deve ser resolvida no publicador OCI imutável; não promover branches inteiras.

Novo teste b37cdb074918ef3275fbd586: mode=cross_account, state=delivery_verified; desafio observado=true, resposta recebida=true, sender_ack=device, peer_reply_ack=3, error=null. Janela 1796319526104–1796319529197 (aprox. 3,1 s), 03/12 14:38:46–14:38:49 Brasília. Instância ee1a4603 / número exclusivo final 7700 envia para ponta privada final 9612; resposta volta para 7700. Auditoria persistida no painel Segurança: registro 118 probe.completed, Master HOMOLOG; solicitação e conclusão nos registros 117/119, correlação 43dcc5452e89aa1248eb13ba. Observações peer: notify=1, append=0, unreadable=0, exact=1, self=1. O contador self é legado de diagnóstico e não altera mode=cross_account. Terceiro ensaio nas últimas 24h; limite 4, não repetir sem necessidade. Instâncias conectadas, sem renovar sessões.

CI: PostgreSQL 47162716054 SUCCESS (app4f79); peer 47161811190 SUCCESS (fonte5865, conteúdo da imagem peer inalterado em edf8); bootstrap47162702970 SUCCESS; sandbox serializado47163666805 SUCCESS (edf8). A execução serial resolveu esta rodada sem aumentar recursos nem afrouxar isolamento; SIGKILL anterior não comprova sozinho OOM.

Produção foi reconsultada: app4963ee6a, monitor519a07a3 e DB254e77ad continuam online nas revisões anteriores, sem alterações. AUTOMATION_ENABLED permanece false. Entrega real está comprovada para este ensaio; NÃO equivale a publicação automática pronta. Próximos passos: integrar verificador independente Ed25519/adaptadores somente leitura, atestações OCI reais, identidade do deploy efetivo e aprovação Master vinculada ao artefato, publicador/rollback imutáveis e prova fim a fim da automação. Não usar o publicador legado baseado em git_commit para liberar produção. Núcleo evidence-verifier apenas preparado em preparacao/executor-ia.


### 03/12/2026 — Contrato OCI, aprovação revalidada e núcleo de publicação

Preparados o contrato estrito OCI, imagem anterior vinculada, validade máxima de 15 minutos e a integração do contrato ao ledger do painel. Aprovação Master confere as evidências novamente sem renovar o prazo original. Núcleo image-only faz claim persistido global, revalida antes do envio e só conclui após conferir a revisão/digest/deploy realmente executados; incerteza ou reinício não repetem deploy. Export createPublishEngine migrado para OCI; algoritmo anterior renomeado createLegacyTestPublishEngine, exclusivo de regressão. Dockerfiles preparados com a dependência nova; UI preparada para mostrar imagem anterior e teste de entrega. Nenhum serviço/credencial/transporte real novo ou deploy nesta etapa; defaults do servidor continuam sem verifyEvidence/publisherReady e AUTOMATION_ENABLED=false permanece.

Validação local: 75 testes amplos, regressão adicional de expiração/mudança pós-aprovação e 22 testes após migrar o export canônico, todos aprovados. Sintaxe da UI passou. CI ainda deve ser consultada após este push. Nenhum novo ensaio WhatsApp; evidência real continua b37cdb074918ef3275fbd586. Registro OCI/atestação de build, recibo assinado independente, adapters reais, integração autenticada painel/broker e rollback monitorado continuam pendentes. Ler documentacao/PUBLICACAO-IMUTAVEL.md para roteiro e limites. Produção intocada.


### 03/12/2026 — CI integral aprovada; sem novo deploy

Código testado: preparacao/executor-ia 55c5f77f0adeb906e081a058d5307f412cc75640 e homolog/central-ia 5be21940f6eb833dfd02e6f4d7ad4633b607f9e0. Todos concluídos SUCCESS e sem etapas puladas: bootstrap 47169102276/job144477227140; peer/imagens 47169102203/job144477225669; sandbox isolado 47169102214/job144477227073; PostgreSQL/imagens/TLS real 47169114945/job144477273137. Os testes usam dados descartáveis e não são nova entrega WhatsApp. Teste real válido de operação continua b37cdb074918ef3275fbd586; não foi promovido a manifesto de release.

Retomada facilitada também na main: commit documental 6adae1ccfae148b65ea3a382306ab6de5ef91ea0 adicionou documentacao/ESTADO-ATUAL.md e indicação no README/AGENTS, preservando o histórico antigo. Nenhum arquivo de aplicação alterado na main. Outro chat deve partir desse índice e seguir as branches ativas.

Railway reconferida após o push: produção app4963ee6a, monitor519a07a3, DB254e77ad; HOMOLOG appfaa8e5bb, peer6ef09313, WA-Reparo e697e942, DB7fd74390 — todos online nas implantações anteriores, sem novo deploy. Não houve variável, volume, banco ou sessão modificada. A próxima entrega continua sendo registro/atestação OCI reais, assinatura independente da prova, adapters e broker autenticado, não ativação do rascunho legado ou promessa de automação completa.


### 03/12/2026 — Registro privado e atestação de HOMOLOG iniciados

Nova branch infra/imagem-homolog para builder fixo. Imagem ghcr.io/arrobajunior/wa-arroba-homolog-proof, privada; fonte fixada em 5be21940f6eb833dfd02e6f4d7ad4633b607f9e0, CI47169114945/attempt1 e blob5eee61be conferidos por REST. Não há entrada livre de revisão/Dockerfile/registro. Workflow usa GITHUB_TOKEN temporário com escopo do job e OIDC; não usa segredo do app, Railway ou banco, não faz deploy e não muda visibilidade. Actions fixadas por SHA. Evidência declara scope=homolog_bootstrap e production_eligible=false. Validação criptográfica será feita por gh attestation verify com identidade/revisão/ref do builder fixadas; análise do JSON posterior não substitui assinatura. Sete testes locais da política passaram; execução real do build/registro/assinatura ainda precisa ser conferida. O verificador de release Ed25519 não foi adaptado para aceitar automaticamente este recibo Sigstore; ponte independente/política de candidato sobre produção continuam pendentes.


### 03/12/2026 — Imagem publicada/assinada; verificação final interrompida

Builder41f88e1, run47173905664/job144494415482: build/push e assinatura concluídos. OCI digest sha256:7695445e23bb1a4da6446e4f66f0c35e93839ef71c57cbce4805747c898a92cf, fonte5be21940, atestação75947212. gh attestation verify avançou até a política adicional, que interrompeu com IMAGE_PACKAGE_MUST_BE_PRIVATE. Run terminou FAILURE; não declarar privado/validação completa antes de conferir os metadados reais. Nenhum deploy ou alteração de visibilidade ocorreu.

Adicionada verificação independente em outro job, sem packages:write ou id-token:write, que reutiliza EXATAMENTE o digest já publicado e confere certificado/revisão/ref do builder original, além de reconstruir os metadados esperados com constantes confiáveis. O predicate baixado não escolhe sua própria origem. Diagnóstico limitado a nome/tipo/visibilidade do pacote; não imprime credenciais. Nove testes locais aprovados. Novo run ainda precisa ser conferido. A imagem segue inelegível para produção e o run de build com falha é preservado no histórico.


### 03/12/2026 — Privacidade do pacote confirmada como bloqueio

Run independente47174649714/job144497057702 confirmou assinatura com identidade do builder fixada, mas a checagem posterior falhou: PACKAGE_METADATA name=wa-arroba-homolog-proof,type=container,visibility=public. A expectativa inicial de pacote privado não se confirmou: a vinculação ao repositório público herdou acesso público. Preservar os runs com FAILURE; não chamar a etapa de validação completa nem usar a imagem em produção. O build recebeu somente o código público fixado, sem variáveis, banco, conversas, sessões ou chaves de produção.

Correção: builder deixa de rodar automaticamente em push; gate agora rejeita também pacote ausente, exigindo um pacote privado previamente confirmado ANTES de publicar qualquer imagem. Nove testes locais passaram, incluindo rejeição de pacote ausente/público. Não houve outro build, exclusão, alteração de visibilidade, deploy ou variável nesta correção.

Próximo bloqueio concreto: provisionar pacote separado privado sem herdar o repositório público. Para isso, cadastrar no GitHub Actions um secret PRIVATE_GHCR_PUBLISH_TOKEN com PAT classic específico de write:packages (sem repo/delete:packages). Não enviar a chave ao chat; não reaproveitar a chave OpenAI ou copiar segredos do WA-Reparo. Esse secret é requisito de uma etapa de provisionamento futura, ainda NÃO conectada ao workflow atual. Depois de confirmar privacidade e conceder leitura mínima ao builder/verificador/Railway, atualizar o destino fixo e validar nova imagem/assinatura independentemente. Não relaxar o gate privado para aceitar o pacote público nem transformar a prova de bootstrap em aprovação de release.

Produção reconsultada online, sem mudanças: app4963ee6a, monitor519a07a3, DB254e77ad. A automação completa continua desligada e depende ainda de recibos WhatsApp assinados, adapters/broker e aprovação Master autenticada. Referência de trabalho desta etapa: branch infra/imagem-homolog, documentacao/IMAGEM-HOMOLOG.md.

### 04/12/2026 — Arquivo do workflow incluído no checkout do verificador

A regressão adicional da revisãoa171dde falhou no CI47344718607 porque o sparse-checkout não incluía o próprio YAML lido pelo teste (ENOENT). Os dois testes de política anteriores passaram; nenhuma conferência de registro ou build novo ocorreu nesse run. Corrigido checkout para incluir explicitamente .github/workflows/verify-homolog-image.yml, mantendo permissões somente leitura, digest e identidade originais.18 testes locais aprovados; nova CI em conferência. A verificação real47344176666/attempt2 continua SUCCESS, sem apagar runs com falha.

### 04/12/2026 — Regressões de prazo e conversa reforçadas

Assinatura agora exige JID direto também no ACK, recusando grupo mesmo quando remoteJidAlt aponta ao telefone esperado. A janela do nonce usa uma única leitura de relógio; teste incremental confirma exatamente90s, evitando1ms excedente entre chamadas.20 testes direcionados de recibos/probe/chave/verificador passaram após o reforço (além dos101 da rodada ampla anterior). Workflow inclui mudanças de evidência/receitas entre seus gatilhos. Nova CI deve conferir a revisão final; execução anterior eventualmente cancelada não equivale a falha funcional nem a sucesso dessa revisão. Sem deploy ou assinatura real.

### 04/12/2026 — Inicializador passa a opção explícita ao processo isolado

CI47349704000 passou66 testes e ambos os builds, mas o ensaio Docker falhou porque PEER_RECEIPTS_ENABLED não estava na allowlist do inicializador. O runtime filho manteve assinatura desligada; o teste detectou ausência da chave sintética (ENOENT), sem envolver WhatsApp ou dados reais. Corrigida somente passagem da opção explícita; nenhuma credencial adicional entra na allowlist. O ensaio Docker deve confirmar a criação0600/publicInfo e recibo nulo sem eventos antes de considerar esta etapa aprovada. Execuções com falha preservadas.

### 04/12/2026 — Identidade PN contraditória recusada

Recebimento e ACK agora só usam remoteJidAlt/senderPn para resolver LID. Um JID de telefone diferente não pode ser substituído por um campo alternativo com o telefone esperado. Casos de grupo e PN contraditório foram incluídos nas regressões, preservando suporte ao LID e ao ID exato da resposta.20 testes direcionados passaram; a próxima CI deve validar a revisão final com boot corrigido. Sem deploy ou teste real.
