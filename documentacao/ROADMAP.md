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

## Retomada conferida — 04/12/2026

A sequência de trabalho é **preparação → HOMOLOG → aprovação Master da imagem exata → produção**. Esta revisão é documental: não aplica deploy, variáveis ou mudanças em sessões. Consulte [RETOMADA-2026-12-04.md](RETOMADA-2026-12-04.md) para a comparação entre GitHub, Railway e pendências.

- O segundo número já foi pareado. O ensaio entre contas `b37cdb074918ef3275fbd586` terminou `delivery_verified`, com ACK nas duas direções em 03/12. Não repetir o pareamento ou o teste por causa de notas históricas abaixo.
- Railway reconsultada em 04/12: app HOMOLOG `faa8e5bb` / SHA `4f79ced421408e4005839122de6ea162093b28f5`; peer `6ef09313` / SHA `edf8d78dfeb269ef791b531be8b7c03322318b79`; app produção `4963ee6a` / SHA `971135dff273060dbaab8124231a782b25a50c44`; todos com status de deploy SUCCESS. Isso não é um novo ensaio funcional de WhatsApp.
- Build e assinatura da imagem de bootstrap ocorreram, mas os runs `47173905664` e `47174649714` falharam. A verificação independente passou na assinatura e falhou na política de privacidade do pacote. Não apresentar essas execuções como aprovação integral.
- Bloqueio atual: pacote privado separado, sem herança pública; o secret `PRIVATE_GHCR_PUBLISH_TOKEN` ainda depende de confirmação do usuário. Ele não está ligado ao workflow atual. Não enviar valores ao chat.
- Depois: acesso mínimo ao pacote, nova imagem e verificação independente em HOMOLOG; recibos WhatsApp assinados; adapters do verificador; broker separado; aprovação Master autenticada; retorno monitorado e ensaio completo. A automação completa continua pendente.

# Roadmap e ponto de retomada

## Implementado
- [x] Gateway e comandos de integração descritos em COMPATIBILITY.md.
- [x] Diagnosticar @lid no from do webhook.
- [x] Resolver associações de telefone conhecidas e persistir por instância.
- [x] Preservar identidade original e indicar ausência de resolução.
- [x] Documentar continuidade na raiz e nesta pasta.

## Próximo passo — homologação com TI
1. Confirmar que Railway implantou o commit que contém esta documentação e a resolução de LID; verificar saúde e conexão WhatsApp.
2. Solicitar mensagem de teste de um telefone conhecido e comparar data.from com o telefone real. Não reutilizar a mensagem antiga esperando que seja reenviada automaticamente.
3. Se chegar phoneResolved=false, verificar se a sessão recebeu senderPn, contatos com lid/jid ou chats.phoneNumberShare. O payload antigo sozinho não permite descobrir o telefone.
4. Validar resposta do sistema cliente, anexos, ACKs e reconexão.
5. Registrar aqui resultado, data e próximo passo. Sem payloads pessoais nem tokens.

## Critérios de aceite
- Conversa individual com associação comprovada: from contém telefone@c.us.
- Sem associação: mantém LID e phoneResolved=false; receptor não usa os dígitos do LID como telefone.
- Grupos preservam @g.us; identidade de participante é independente.
- Associações persistem no reinício e não vazam entre instâncias.
- Sem regressão no envio e nas referências de mensagens.

## Verificação local
node --test transport.test.mjs: 13 testes aprovados, incluindo regressão de LID; sockets e webhooks simulados, sem WhatsApp real.
Não foi feita atualização da biblioteca Baileys.

## Evoluções pendentes
- Avaliar tratamento do cliente quando telefone não estiver disponível (fila/reprocessamento após aprender associação).
- Avaliar cobertura e necessidade de atualizar Baileys em trabalho separado, com validação de sessões.
- Avaliar unificação de identidade em histórico/consultas e ações; fora desta correção de payload.
- Manter limites de compatibilidade, operação e armazenamento documentados.

## Administração Geral — ponto de retomada
- [x] Configuração compartilhada, acesso ADMIN, log imutável pela aplicação.
- [x] Histórico persistente, deduplicação, recuperação e retentativas de e-mail.
- [x] E-mail HTML de alerta, texto alternativo e botão de teste auditado.
- [x] Destaque vermelho no dashboard/listagem e atualização automática.
- [x] 42 testes automatizados aprovados.
- [x] Autorização explícita recebida para cadastrar as credenciais SES no serviço Railway WA-Arroba/production.
- [x] SES_SMTP_USER e SES_SMTP_PASS cadastradas no serviço, sem publicar valores.
- [ ] Admin cadastrar e-mail em Administração Geral e usar Enviar e-mail de teste.
- [ ] Homologar queda/recuperação com uma instância de teste já pareada, sem desconectar canais reais apenas para testar.
- [x] Implantação da Administração Geral (a88ef44) confirmada como SUCCESS.
- [ ] Confirmar implantação que aplica as novas variáveis SMTP e registrar resultado do envio real. Variáveis cadastradas não comprovam autenticação SMTP nem entrega de e-mail.

## Histórico detalhado — ponto de retomada
- [x] Card independente com todas as quedas paginadas e filtros.
- [x] Detalhes com duração, recuperação, código/origem e identidade capturada na queda.
- [x] Linha do tempo de conexão e envio de e-mails, também paginada.
- [x] Resumos e frequências no conjunto completo filtrado.
- [x] Migração preserva registros antigos e informa os limites de dados não coletados.
- [x] 46 testes aprovados e navegação/filtros/detalhes verificados em DOM local.
- [x] Implantação SMTP 0333f587 confirmada como SUCCESS antes desta alteração.
- [ ] Confirmar implantação desta expansão no Railway e homologar com ocorrências reais futuras; os novos detalhes técnicos só existem a partir desta versão.
- [ ] Homologar autenticação SMTP/entrega usando o destinatário configurado, sem inventar confirmação a partir do cadastro de variáveis.

## Auditoria de atividades — ponto de retomada
- [x] Aba por instância e log central paginados, com filtros por pessoa/ação/resultado/data/origem da autoria.
- [x] Criação/acesso/configuração/token e solicitações de conexão/desconexão auditados no servidor.
- [x] Integrações autenticadas e eventos automáticos identificados separadamente de usuários.
- [x] Confirmação de número e troca do número conectado, com anterior/novo e correlação explícita com a solicitação quando disponível.
- [x] Logs não incluem valores de tokens, senhas, QR, mensagens ou URL completa de webhook.
- [x] Registros protegidos contra edição/exclusão pela aplicação e preservados em reset/reinício.
- [x] Migração histórica sem inventar autoria, permissões e isolamento de filtros USER verificados.
- [x] 52 testes aprovados e interface verificada em DOM local.
- [x] Implantação anterior 6c791cf do histórico de quedas confirmada como SUCCESS.
- [ ] Confirmar implantação desta auditoria no Railway e validar no painel com ações reais autorizadas. Não desconectar instâncias de produção apenas para testar.
- [ ] Homologação SMTP/entrega real continua dependendo do destinatário e botão de teste já existentes; cadastro de variáveis não comprova entrega.

## Preferência atual de registro de acessos
- [x] Simples visita à instância não gera novo log; não reintroduzir instance_viewed.
- [x] Acesso à aba/consulta de Mensagens continua gerando messages_viewed.
- [x] Manter auditoria de ações e preservar registros antigos.

## Tolerância de reconexão — regra prioritária atual
- [x] Recuperação automática em menos de 60s não gera e-mail/queda/vermelho nem par redundante na auditoria.
- [x] Prazo persistido; retries não reiniciam a contagem; confirma queda persistente sem depender de novo evento de socket.
- [x] Desconexão explícita, sessão encerrada/substituída, QR exigido e tentativas esgotadas continuam imediatos.
- [x] Classificação conservadora de ocorrências breves anteriores, preservando histórico/e-mails e sessão intencionalmente desconectada.
- [x] Filtro padrão de quedas confirmadas e opção para consultar reconexões breves anteriores.
- [x] 61 testes aprovados; limites de tempo, persistência, auditoria e regressões de interface verificados.
- [ ] Confirmar implantação e observar ocorrências reais futuras: a estação intencionalmente desconectada deve permanecer em alerta; reconexões de poucos segundos não devem disparar novos e-mails.
- [ ] Não remover a tolerância nem voltar a enviar no primeiro close. Não apagar registros/e-mails antigos para esconder falsos positivos.

## Nome e desativação — ponto atual de retomada
- [x] Nome editável com identidade técnica preservada.
- [x] Desativação/reativação auditada e abas separadas.
- [x] Bloqueio de API e reconexões, preservando dados/chaves/fila.
- [x] Quedas encerradas por desativação separadas de reconexão.
- [x] 64 testes automatizados aprovados.
- [ ] Conferir implantação deste recurso e homologar com instância de teste autorizada; reativar não conecta sozinho.
- [ ] Registrar resultados operacionais futuros sem tokens nem dados pessoais.

## PostgreSQL — prioridade atual, sem implantação autorizada
- [x] Preparação em branch separada, sem main/deploy.
- [x] Schema de 17 tabelas, importação transacional, backup consistente e verificação de todas as tabelas/chaves/IDs.
- [x] 6 testes da transferência em motor PostgreSQL embarcado com dados sintéticos.
- [ ] Portar acesso síncrono SQLite para PostgreSQL assíncrono, sem bloquear o event loop.
- [ ] Suíte operacional completa no PostgreSQL, pausa/drenagem, fila e retomada sem duplicidade.
- [ ] Validar banco privado Railway/usuário restrito, chave e backup/restauração reais.
- [ ] Aguardar aviso do Arroba antes de publicar main ou executar qualquer virada.
- [ ] Segurança de conversas (MFA/permissão própria/criptografia/retenção) e capacidade de 100+ sessões: ainda não implementadas nem homologadas.
- [ ] Seguir o roteiro e os bloqueios de POSTGRESQL.md; variáveis sozinhas não mudam o backend.

## Adaptação PostgreSQL — segunda etapa iniciada
- [x] Cliente assíncrono, pool limitado, transação por conexão, erros sem conteúdo/URL, limites de tempo e inteiros seguros.
- [x] Leitura da chave original sem regeneração e store com validação de privilégio/schema/triggers/credenciais.
- [x] Auditoria e histórico de quedas portados para repositórios PostgreSQL assíncronos.
- [x] 17 testes PostgreSQL locais e 64 testes SQLite aprovados.
- [ ] Próximo imediato: autenticação/usuários, instâncias, branding e rotas HTTP usando await.
- [ ] Portar alertas e transporte/fila/wa_keys, preservando ordenação e proprietário único da sessão.
- [ ] Seleção explícita do backend, pausa/drenagem, teste completo em PostgreSQL real, backup e restauração.
- [ ] Publicação/virada SOMENTE após aviso do Arroba; até lá continuar na branch preparacao/postgresql.

## PostgreSQL — cadastro e controle preparados
- [x] Login/sessões/usuários assíncronos, proteção Master e revogação de sessões.
- [x] Cadastro/lista/detalhes/nome/webhook/token de instância com autoria e quota atômica.
- [x] Listagem/dashboard com contagens e alertas em lote; identidade visual assíncrona.
- [x] Roteador HTTP preparatório e 26 testes PostgreSQL locais; 64 testes SQLite preservados.
- [ ] Próximo: alertas de 60s e transporte/fila/wa_keys com ordenação e proprietário único por sessão.
- [ ] API de integração e rotas de mensagens/QR/conexão/lifecycle; composição de servidor completo.
- [ ] Banco Railway real, HTTPS/TLS, pausa/drenagem, recuperação e capacidade 100+ continuam sem homologação.
- [ ] Não publicar main/deploy nem importar dados reais antes de concluir as validações e receber o aviso de virada.

## PostgreSQL — alertas e credenciais preparados
- [x] Alertas assíncronos com tolerância contínua de 60s, persistência e retomada.
- [x] Claim de e-mail, retry limitado, envio ambíguo sem duplicação automática e desativação sem recuperação falsa.
- [x] Configuração/teste de e-mail geral via roteador preparatório, com autoria real e permissão ADMIN.
- [x] Adapter Baileys/wa_keys criptografado, lote atômico, snapshots e invalidação de gravações obsoletas.
- [x] 43 testes PostgreSQL locais e 64 testes SQLite aprovados.
- [ ] Próximo: transporte completo e dono exclusivo da sessão; fila de mensagens/ACK/webhooks sem duplicidade.
- [ ] API compatível e rotas de mensagens/QR/conexão/lifecycle, startup/shutdown e pausa/drenagem.
- [ ] recoverInterrupted somente após adquirir propriedade exclusiva; nunca executá-lo em paralelo com SMTP ativo.
- [ ] Ensaiar múltiplas conexões reais, Railway/TLS, restauração e carga; não fazer merge/deploy ou virada ainda.

## PostgreSQL — transporte/fila preparados
- [x] Transporte Baileys assíncrono com auth-state, lifecycle interno, QR, retry, LID, ACK, mídia e operações de cache.
- [x] Fila com claim atômico, prioridade/expiração, recuperação segmentada, envio ambíguo sem reenvio e rechecagem de acesso.
- [x] Propriedade exclusiva por banco/schema com conexão dedicada e fechamento em perda do lock.
- [x] 66 testes PostgreSQL locais e 64 testes SQLite aprovados; serviços externos/sockets simulados.
- [ ] Próximo: API compatível (token/envio/mídias/settings/chats/grupos/contatos) e rotas HTTP de mensagens/QR/conexão/lifecycle.
- [ ] Compor servidor completo, readiness, startup/shutdown/pausa, build e ensaio ponta a ponta.
- [ ] Na perda do guard, parar alerts e HTTP mutável; antes de liberar guard, drenar transporte/SMTP.
- [ ] Parar serviço SQLite antigo antes de restaurar sessões PostgreSQL; guard não protege contra ele ou cópias em schemas diferentes.
- [ ] Não fazer merge/deploy/virada ainda. Banco/TLS/WhatsApp reais, teste de carga e restauração continuam pendentes.

## PostgreSQL — API e lifecycle HTTP preparados
- [x] API compatível assíncrona, tokens/IDs/filtros/settings, anexos e operações do transporte.
- [x] Revalidação de acesso após mídia, quota/limpeza/reenvio e auditoria transacional.
- [x] Rotas do painel de mensagens/QR/connect/disconnect/desativar/reativar; visita comum sem log, aba Mensagens auditada.
- [x] 77 testes PostgreSQL locais e 64 SQLite aprovados com dados sintéticos.
- [ ] Próximo: servidor completo, estáticos/mídia, readiness, ownership, recuperação, startup/shutdown e pausa/drenagem HTTP/SMTP/transporte.
- [ ] Preparar entrada/build sem ativação automática e ensaiar composição ponta a ponta.
- [ ] Validar PostgreSQL TCP/TLS/privilégios/backup/restauração, WhatsApp real e carga 100+ antes da virada autorizada. Não fazer merge/deploy ainda.

## PostgreSQL — composição concluída em preparação
- [x] Fábrica de servidor com API/painel/estáticos/mídia e startup ordenado por ownership/recuperação/restauração.
- [x] Readiness, pausa terminal com drenagem HTTP/transporte/alertas e shutdown ordenado; bloqueio imediato em perda de dono.
- [x] 85 testes PostgreSQL locais e 64 SQLite aprovados; sem serviços reais.
- [ ] Próximo: entrada executável/build específicos, supervisão de sinais/erro de listen e ensaio de processo, sem ativação por DATABASE_URL isolada.
- [ ] Validar PostgreSQL real/TLS/privilégios/backup/restauração, limite/distribuição e carga 100+, WhatsApp/SMTP reais em janela autorizada.
- [ ] Não fazer merge/main/deploy/importação final antes do aviso do Arroba. Serviço SQLite antigo deve parar sockets antes de restaurar sessões reais no PostgreSQL.

## PostgreSQL — entrada e build separados preparados
- [x] start:postgres/runtime e Dockerfile.postgres com opt-in, config/TLS e restauração explícita.
- [x] Supervisão de sinais durante startup/listen, erros TCP/readiness e shutdown sem encerrar escritor à força.
- [x] 94 testes PostgreSQL e 64 SQLite locais aprovados; subprocesso TCP/SIGTERM e imports de build conferidos.
- [ ] Construir e executar imagem Docker isolada; Docker indisponível neste ambiente, build ainda não homologado.
- [ ] PostgreSQL real isolado: TLS/privilégios/importação autorizada/backup/restore/múltiplas conexões, depois carga 100+ e recursos.
- [ ] Planejar janela/reversão e testes reais autorizados. Não fazer merge/main/deploy/migração final ou alterar variáveis de produção ainda.

## PostgreSQL — ensaio automatizado preparado
- [x] Workflow sem secrets/deploy para construir imagem e testar PostgreSQL local TLS com dados sintéticos.
- [x] Ensaio de permissões/owner concorrente/claim/ACK, HTTP da imagem e dump/restore das 17 tabelas.
- [x] Local: 94 PG aprovados, 1 ensaio real ignorado, 64 SQLite aprovados; YAML/sintaxe conferidos.
- [ ] Conferir aprovação real do workflow Actions do commit; corrigir qualquer falha antes de considerar imagem/TCP/TLS/restore homologados.
- [ ] Carga100+ e validação do destino isolado autorizado; depois planejar janela/reversão e homologar WhatsApp/SMTP com autorização.
- [ ] Não fazer merge/deploy/importação final ou mudar variáveis de produção ainda.

## 24/11/2026 — Auditoria e preparação da virada autorizada
Arroba autorizou avançar para produção, com objetivo de concluir em até uma hora. Ainda não ocorreu virada. Confirmados serviços WA-Arroba/WhatsAPI_DB saudáveis e volumes preservados na Railway. Conexão OAuth retorna somente nomes de variáveis e não executa comandos no volume; acesso CLI/SSH para backup consistente e chave original ainda precisa ser habilitado. Não parar o serviço antes desse acesso e do backup.
Envios rotineiros de texto/anexos/contatos/localização e upload deixam de gerar auditoria por mensagem (SQLite e PostgreSQL); registros próprios das mensagens mantidos. Configurações, lifecycle, limpeza/reenvio e outras ações sensíveis continuam auditados. Nenhum histórico antigo foi excluído, nem política de retenção destrutiva aplicada. Validados 64 testes SQLite e 8 da API PostgreSQL. Código somente na branch de preparação. Próximo: obter acesso CLI/SSH, conferir CI real, backup/chave, validar destino/TLS/role, drenar e executar migração na janela autorizada; preservar retorno sem repetir envios.

## 25/11/2026 — Ordem histórica das colunas e acesso ao destino
Usuário confirmou acesso SSH ao serviço WA-Arroba, backup inicial em /app/data/backup-pre-postgres-1795613466535 (quick_check=ok, foreign_key_check=0), certificado público CA salvo em /app/data/postgres-root.crt, TLS validado para postgres.railway.internal e destino sem tabelas. Credencial atual é superadmin: ainda falta role runtime restrita. Não copiar credenciais para documentação. Origem permanece SQLite ativa; backup inicial não é snapshot final de virada.
O ensaio parou com SOURCE_SCHEMA_MISMATCH: instances/messages tinham as mesmas colunas/tipos/PK, mas ordem física histórica diferente da base nova. Corrigida somente a comparação de metadados da origem para ignorar ordem; tipos/PK/colunas desconhecidos continuam rejeitados. Hashes/INSERTs continuam mapeados por nomes no manifest, e destino mantém schema canônico. Sete testes de transferência aprovados, incluindo SQLite real com ordem física diferente, snapshot/digests/importação e manutenção da rejeição de mudanças estruturais. Não altera banco ativo, backup nem schema destino.
Próximo: atualizar clone temporário /tmp/wa-postgres-preparacao para o commit desta correção, preparar ensaio a partir do backup inicial e validar importação em schema rehearsal antes de drenar e tirar snapshot final. Ainda não houve importação nem virada; confirmação de CI Docker/carga/SMTP/WhatsApp reais segue pendente.

## 25/11/2026 — Ensaio real aprovado e manutenção para virada
Usuário confirmou importação verificada por hashes/contagens das 17 tabelas em wa_rehearsal_validacao: 3 usuários, 6 instâncias, 7.102 mensagens e 5.663 registros de chaves. Usuário wa_runtime criado com senha aleatória em /app/data/postgres-runtime.json (0600); openPostgresStore validou restrições, schema, invariantes e chave original. Servidor composto foi iniciado localmente contra PostgreSQL real do projeto, com socket WhatsApp/webhook/SMTP bloqueados: ownership exclusivo, readiness200 e dashboard401 aprovados, shutdown concluído. Isso não comprova envio WhatsApp/SMTP real nem carga100+.
Preparada entrada PG_MAINTENANCE=true que NÃO importa store/transporte/runtime, retorna health200 e API/readiness503, sem escritores ou sessões. PG_RUNTIME_CONFIG_FILE lê arquivo regular protegido (0600), usa URL restrita em preferência ao DATABASE_URL administrativo e rejeita divergência entre schema do arquivo e PG_SCHEMA. Dockerfile.postgres inclui ferramentas de transferência para execução manual via SSH. Suítes locais: 97 PG aprovados + 1 ensaio Docker opcional ignorado; 64 SQLite aprovados. Dois novos testes cobrem arquivo restrito e subprocesso de manutenção/SIGTERM. Não confundir preparação, deploy e ativação final.
Próximo: deploy pinado da receita PostgreSQL em MANUTENÇÃO, overlap0 e drenagem; confirmar old process parado e modo manutenção. /tmp será perdido no redeploy; backup inicial, certificado e credencial persistem no volume /app/data. Depois tirar snapshot final com escritores parados, importar em schema NOVO wa_app, conceder grants wa_runtime, validar com chave original e mudar APENAS o schema no arquivo protegido. Só então remover manutenção e restaurar sessões. Não ativar runtime contra rehearsal com credenciais de sessões antigas, nem usar banco vazio como backend. Não imprimir/copiar senhas para chat/GitHub.
Retorno antes de ativar PG: redeploy do build SQLite original 00b5328a-3820-4051-b31d-03a913f77d80, código main e Dockerfile original. Certificado/backup/credencial não alteram SQLite. Depois de aceitar novas mensagens no PG, retorno ao SQLite exige reconciliar filas/ACK/mensagens e evitar reenvio; não é rollback cego. Estado do banco original e volume devem permanecer preservados.

## 25/11/2026 — Manutenção implantada (virada ainda não concluída)
Deploy b38209e7-18d9-44ec-827d-f252e59afea6 confirmado SUCCESS na Railway, pinado em 0e35223469da3e36c18a038bfeaff5c48c22ac4d com Dockerfile.postgres. Build Docker real concluído. Log confirma maintenance ativa sem banco/SMTP/WhatsApp. Deploy antigo 00b5328a-3820-4051-b31d-03a913f77d80 consta REMOVED. Fonte segue preparacao/postgresql pinada; main não foi alterada. API responde manutenção e números temporariamente desconectados. /app/data preservado; /tmp anterior perdido.
Flags live: PG_RUNTIME_ENABLED=true, PG_MAINTENANCE=true, PG_RUNTIME_CONFIG_FILE=/app/data/postgres-runtime.json, PG_SCHEMA=wa_app, PG_CA_FILE=/app/data/postgres-root.crt, PG_RESTORE_CONNECTIONS=true. Arquivo de credencial ainda aponta para wa_rehearsal_validacao, portanto NÃO remover manutenção antes da importação final e atualização segura desse schema. Runtime normal rejeita divergência de schema.
Próxima ação obrigatória: usuário reconectar SSH WA-Arroba, conferir maintenance local, gerar backup/snapshot FINAL dos escritores parados, importar wa_app novo e grants, validar store com role restrita/chave original, atualizar schema no arquivo 0600 e só então desativar manutenção/redeploy. Não usar backup inicial como fonte final. Nenhuma importação final ou reconexão WhatsApp em PG foi feita até este registro.

## 25/11/2026 — PostgreSQL ATIVO EM PRODUÇÃO
Virada executada. Após deploy de manutenção e encerramento do SQLite, snapshot final validado em /app/data/postgres-final-1795616352699 (não confundir com backup inicial). Importação em schema NOVO wa_app confirmou hashes/contagens das 17 tabelas: 3 usuários, 6 instâncias, 7.203 mensagens, 5.671 registros wa_keys, 7.203 IDs públicos e demais históricos preservados. Grants wa_runtime aplicados; store definitivo validou role restrita, schema/invariantes/chave original e contagens. Arquivo /app/data/postgres-runtime.json (0600) atualizado atomicamente para schema wa_app; cópia anterior .pre-cutover preservada. Não publicar/abrir esses arquivos no chat: contêm credencial.
PG_MAINTENANCE=false aplicado. Deploy 97cac596-55ff-4c61-a21f-c7441d25cd19 confirmado SUCCESS; manutenção b38209e7-18d9-44ec-827d-f252e59afea6 REMOVED. Log novo: [postgres] Serviço iniciado. Probes HTTPS públicos conferidos: /api/ready200 com oktrue, /api/health200 com oktrue, /api/dashboard401 sem sessão. Isso confirma aplicação/dono/banco ativos e autenticação exigida, NÃO confirmação individual de todas as sessões WhatsApp nem homologação de envio/recebimento/SMTP.
Configuração Railway: fonte preparacao/postgresql com commitSha 0e35223469da3e36c18a038bfeaff5c48c22ac4d e Dockerfile.postgres; metadado do deploy aponta 65e2abbe7fe41645f8c78a2a489a2c1f81fc677d, commit somente documental com mesmo código. Registrar ambos; não supor que um novo redeploy usa automaticamente a versão desejada. main ainda contém código SQLite e npm start ainda inicia SQLite no checkout main. NÃO reconectar main/Dockerfile original nem iniciar SQLite contra as mesmas sessões por engano. Consolidar main/fonte de deploy em etapa controlada após validação funcional.
Credencial runtime vem de PG_RUNTIME_CONFIG_FILE=/app/data/postgres-runtime.json com role wa_runtime, schema wa_app e TLS via PG_CA_FILE=/app/data/postgres-root.crt. DATABASE_URL administrativo antigo continua presente para manutenção; não é a URL escolhida pelo runtime. PG_RUNTIME_ENABLED=true, PG_SCHEMA=wa_app e PG_RESTORE_CONNECTIONS=true. Não compartilhar valores de conexão. Volume /app/data e SQLite original/backups preservados; master.key original continua necessária. NÃO apagar volume após migrar: ainda armazena chave, CA, credencial e backups. Planejar backup protegido externo de PG+chave/config e retirada posterior da credencial superadmin do app com acesso de manutenção alternativo.
Próximo: Arroba entrar no painel e confirmar quantidade/status das instâncias, testar uma mensagem enviada e uma recebida/webhook com a TI, observar reconexões/alertas e teste de e-mail autorizado. Carga100+/1000 não homologada. Conferir logs de bibliotecas para evitar emissão de material de sessão, definir retenção/backup/restore e consolidar branch/main. Após tráfego no PostgreSQL, NÃO voltar cegamente ao SQLite: reconciliar mensagens/filas/ACK e evitar envios duplicados. Para suspender com segurança, usar manutenção e shutdown; não rodar dois backends simultaneamente.

## 26/11/2026 — Destinatário canônico em novas conversas (correção)
Investigação de boas-vindas pending: consulta somente leitura mostrou ACKs device/read/played operando em várias instâncias, inclusive na mesma instância dos exemplos. Consulta contacts/check dos dois exemplos retornou valid, mas JID com 12 dígitos para entrada de 13; números completos, nomes/corpos/tokens não devem ser registrados aqui. Transporte anterior montava JID diretamente do recipient solicitado, sem usar o JID canônico. Não presumir que toda mensagem pending tenha a mesma causa nem que consulta de validade comprove entrega.
Corrigido postgres/transport.mjs: antes de enviar para telefone individual, consultar onWhatsApp e usar o JID PN válido retornado. Nenhuma regra automática de adicionar/remover dígitos; preservados recipient original/IDs públicos/referência no banco/API. Cache positivo por conexão limitado a 2.000 entradas e 5min, descartado em reconexão; grupos e LIDs não consultam esse caminho. Falha/retorno inválido da consulta vira unsent com erro seguro antes de iniciar envio; timeout de envio continua unknown sem reenvio automático. Recheca dono/instância/propriedade após lookup assíncrono. Credenciais/sockets/logs não são expostos.
Validação local: 100 testes PostgreSQL aprovados e 1 ensaio Docker opcional ignorado; 64 testes SQLite aprovados. Três regressões cobrem canônico/cache/expiração/reconexão e preservação da entrada, lookup inválido/erro/grupos/LID e bloqueio durante consulta. Fixtures agora simulam onWhatsApp. A correção é no backend PostgreSQL ativo; transporte SQLite histórico não foi portado nesta alteração.
Próximo: publicar/deploy controlado desta correção, conferir health/readiness e pedir à TI uma NOVA mensagem autorizada a contato de teste para confirmar ACK/device/recebimento. NÃO reenviar automaticamente mensagens antigas sent+pending, alterar ACK ou limpar fila. Se a TI quiser recuperar mensagens antigas, confirmar destinatário/recebimento antes de reenvio explícito para evitar duplicação. Status sent do legado significa função sendMessage retornou, não prova entrega. Manter diagnóstico separado de confirmação pós-deploy.

## 26/11/2026 — Correção de JID publicada em produção
Deploy f86d77c8-0401-4c77-9c01-3cce7ab7f9e4 da revisão 731aabc4b88883dc80f9ad629b0a8be198b34abf confirmado SUCCESS; log [postgres] Serviço iniciado. Código passa a consultar JID PN canônico antes de novos envios diretos. Fonte conectada/pinada nessa revisão na branch preparacao/postgresql; main não consolidada. Durante troca houve timeout de sonda externa; após estabilização, sondas públicas e logs HTTP confirmaram /api/ready200, /api/health200 e /api/dashboard401 sem sessão. 100 testes PG locais e 64 SQLite aprovados, 1 ensaio Docker opcional ignorado. Imagem de produção construída na Railway.
Nenhuma mensagem antiga sent+pending foi reenviada ou marcada entregue. A confirmação de que a correção resolveu os exemplos depende de novo envio autorizado pela TI e confirmação do receptor/ACK. Não assumir que todo pending seja problema de nono dígito: offline, restrições ou falta de confirmação também precisam diagnóstico próprio. Próximo imediato: teste funcional de nova mensagem para contato de teste e acompanhar ACK; recuperar antigas apenas após checar recebimento e obter solicitação explícita.

## 26/11/2026 — Interface mobile em cards
Implementado apenas em public/app.js e public/style.css: até 680px, tabelas de instâncias ativas/desativadas e visão geral viram cards com rótulos, nome completo, responsável (quando autorizado), telefone, conexão, mensagens e botão Gerenciar de 44px. Alertas de conexão permanecem vermelhos. Gerenciamento adapta abas, credenciais, formulários, mensagens completas e histórico com detalhes expansíveis. Cabeçalhos/roles de tabela preservados para acessibilidade; mensagens continuam escapadas. Nenhuma mudança em banco, transporte, tokens, fila ou reconexão.
Validação local em Chromium com dados fictícios: 48 estados combinando perfis admin/usuário, larguras 320/375/390/680px, visão geral, ativas/desativadas e gerenciamento/conexão/mensagens/histórico. Sem overflow horizontal nessas páginas e tabelas, inclusive nomes/textos longos e histórico expandido. Comparação de capturas em 1280 e 1440px: pixels idênticos ao CSS anterior. node --check public/app.js aprovado. Teste visual automatizado usa API simulada; não comprova envio real nem homologação em Safari/iPhone. Demais tabelas administrativas não fazem parte desta adaptação.
Estado: código preparado para publicar na branch preparacao/postgresql; deploy ainda pendente neste registro. Próximo: publicar revisão, deploy pinado com Dockerfile.postgres, conferir readiness/health e arquivos públicos; depois Arroba conferir no próprio celular. Manter pendência de teste de nova mensagem/ACK com TI e demais itens operacionais anteriores.

### Publicação mobile confirmada
Revisão de interface 16567e69b2c4dcb55fcc6d3658c36f09c34e7ca4 publicada na branch preparacao/postgresql. Deploy Railway a9affb3e-39f8-4bb8-ac8b-9929ba108ddd confirmado SUCCESS; fonte pinada nessa revisão, Dockerfile.postgres e volume preservados. Log [postgres] Serviço iniciado. Arquivos públicos /app.js e /style.css conferidos byte a byte com a versão local validada. Durante a troca houve 502/timeouts nas primeiras sondas; após estabilizar, /api/ready e /api/health responderam 200 e /api/dashboard respondeu 401 sem sessão. Isso confirma disponibilidade/autenticação e publicação dos arquivos, não valida ACKs reais ou todas as conexões individuais.
Próximo: Arroba recarregar o painel no celular e revisar cards/abas. Persistem teste funcional de mensagem/ACK com TI, backup/restore protegido, consolidação controlada de main (ainda SQLite), retenção e ensaio de carga. Este registro documental posterior não requer reiniciar o serviço pinado.

## 26/11/2026 — Mobile completo: navegação inferior e administração
Interface até 680px: menu principal fixo inferior com ícones SVG, rótulos curtos, indicação da página e espaço seguro para o rodapé do aparelho. Admin vê Início/Instâncias/API/Usuários/Gestão; usuário vê somente os três primeiros. Menu oculto no login. Cabeçalho compacto preserva a marca. Administração de usuários, identidade visual, auditoria, quedas e documentação passam a cards com campos rotulados; filtros, formulários, janelas de edição/detalhes, paginações e exemplos de código se ajustam à largura. Instâncias desconectadas recebem badge laranja com texto; queda confirmada mantém vermelho. Cor alterada somente no mobile.
Listas da visão geral/ativas/desativadas exibem 10 instâncias por página no mobile, com Anterior/Próxima, intervalo e total. Página atual é preservada durante atualização periódica; limite se ajusta à quantidade e ao alternar desktop/mobile. Ordenação de alertas preservada. Paginação é de apresentação no cliente: o endpoint continua trazendo metadados de todas as instâncias autorizadas; não foi implementada paginação de rede/backend. PC continua mostrando a lista completa. Nenhuma mudança em autenticação, permissões do servidor, banco, envios, tokens ou sessões.
Estado: validação local em andamento; publicação/deploy ainda pendentes neste registro. Próximo: concluir checagens de leitura mobile, paginação/abas por perfil e comparação do desktop; publicar revisão e conferir deploy/arquivos públicos/health. Manter pendências operacionais anteriores e confirmação do usuário em celular real, inclusive Safari/iOS.

### Validação local concluída
Chromium com API e dados fictícios: 109 verificações no total, incluindo 8 comparações pixel a pixel do desktop (visão geral, usuários, documentação e administração geral, em 1280/1440px), todas idênticas à revisão anterior. Mobile verificado em 320/375/390/680px para admin/usuário: páginas sem overflow horizontal, navegação inferior fixa com 5/3 atalhos conforme perfil, edição de usuário e detalhes de queda em modal, troca de breakpoint e login sem menu. Com 23 instâncias, sequência de páginas 10/10/3 e retorno Anterior/Próxima aprovados nas três listas; desktop volta às 23 linhas. Nenhum erro JavaScript ou requisição mutante disparado pela navegação dos testes. node --check public/app.js aprovado. Safari/iPhone físico e backend real não foram exercitados por esse ensaio de UI.

### Publicação da navegação mobile concluída
Revisão 9f05e5e08da4b8fa69c49e2c122d54dea4a50f97 publicada na branch preparacao/postgresql e pinada no serviço WA-Arroba. Deploy a934f8da-17e9-4399-8a83-5e4824b89d2a confirmado SUCCESS, com log [postgres] Serviço iniciado. Após 503/502 transitórios da troca, sondas finais: /api/ready200, /api/health200 e /api/dashboard401 sem sessão. HTML, app.js e style.css públicos conferidos byte a byte com os arquivos locais testados. Banco, variáveis e volume mantidos. Nenhuma mensagem real enviada pelo teste de interface; confirmar visual final em celular do usuário continua sendo a próxima ação. Registro posterior é apenas documental; não exige novo deploy do serviço pinado.

## 01/12/2026 — Diagnóstico da queda coletiva de 30/11 (ainda não resolvida)
Painel autenticado confirmou 21 incidentes abertos das 21 instâncias previamente conectadas; as outras duas ativas nunca tinham conectado. Quedas entre 30/11 21:10:22 e 21:20:44 (Brasília), todas com código inicial 503. Houve uma ocorrência anterior às 21:03:52 recuperada às 21:05:10. Em detalhe de uma ocorrência, as cinco tentativas automáticas posteriores receberam 405, encerrando a reconexão. Código de postgres/transport.mjs confirma limite de cinco tentativas e auto_connect=0 ao esgotá-las; 405 não apaga credenciais nesse caminho, diferentemente de 401.
Railway mantém deploy de 26/11 a934f8da-17e9-4399-8a83-5e4824b89d2a/revisão 9f05e5e08da4b8fa69c49e2c122d54dea4a50f97, sem novo deploy no horário da queda. Último startup registrado em 30/11 08:22:06 Brasília. Sondas atuais: ready/health200 e dashboard401 sem sessão. Métricas das últimas 6h não indicam esgotamento de memória; isso não prova ausência de problemas no horário da queda. Nenhuma alteração de código/configuração/banco/deploy nesta investigação.
Uma tentativa manual de retomada no painel às 01/12 08:58:53, preservando sessão/token, também recebeu 405 (registro #652, tentativa automática 1 às 08:58:57). Não houve confirmação de conexão nem solicitação de novo QR. Não tentar reconectar todas repetidamente nem apagar sessões para diagnosticar. Exibidores da visão geral usam fuso do navegador; histórico de quedas usa Brasília, por isso o mesmo evento apareceu como 01/12 00h no navegador UTC.
Hipótese principal, ainda não validada: incompatibilidade da versão de protocolo WA usada pelo cliente Baileys. Transporte usa biblioteca 6.7.24 e não passa version ao socket; pacote local traz default [2,3000,1043857760]. Relatos primários https://github.com/WhiskeySockets/Baileys/issues/2376 e /issues/2679 relacionam 405 a versões WA rejeitadas/desatualizadas, mas não comprovam a causa deste incidente nem a versão correta atual. Logs da janela também têm erros libsignal de decifragem/contador, sem vínculo causal confirmado com todas as quedas.
Próximo concreto: verificar versão WA aceita atual com fonte primária, preparar ajuste controlado compatível com v6 e testes preservando auth-state, testar uma instância e só restaurar demais após autenticação confirmada. Não prometer retorno sem QR antes de testar. Não tratar 405 como logout nem fazer rollback SQLite. Ainda não houve correção/deploy de recuperação. Segurança: libsignal imprime material de sessão em logs; nunca reproduzir logs brutos em chat/docs e implementar supressão segura em etapa de correção, preservando diagnóstico sem segredos.

## 01/12/2026 — Ajuste controlado do protocolo WA (candidato em validação)
Consulta HTTPS direta a https://web.whatsapp.com/sw.js retornou client_revision=1056670190; upstream Baileys master ainda publica default 1043857760. Candidato explícito [2,3000,1056670190], mantendo Baileys6.7.24/protobufs existentes, sujeito a canário real antes de retomada geral. Não há atualização automática de versão a cada conexão: documentação upstream desaconselha latest indiscriminado.
Runtime aceita WA_WEB_VERSION no formato estrito 2.3000.revisão (inteiro limitado); valida antes de construir o serviço e passa transportOptions.waVersion ao socket. Ausência mantém default original. Transporte valida/copia a versão para impedir mutação entre tentativas. Log emite apenas versão numérica configurada. Nenhuma mudança em schema/chave/token/auth-state/fila nem remoção de sessões. 405 continua sem logout ou apagamento de credenciais. Correção é no runtime PostgreSQL, não no legado SQLite.
Validação: 102 testes PG aprovados, 1 ensaio Docker opcional ignorado; 30 testes direcionados runtime/transporte aprovados; sintaxe aprovada. Regressões cobrem entrada inválida, composição runtime→transporte e nova conexão405 preservando credenciais/versão sem logout. Probe local sem credencial não atingiu handshake útil (408 para default e candidato); não é evidência de rejeição da versão nem de sucesso. A prova decisiva será autenticação no ambiente real.
Plano autorizado: publicar branch preparacao/postgresql, WA_WEB_VERSION=2.3000.1056670190 e PG_RESTORE_CONNECTIONS=false para canário (sem manutenção/bancoalterado), deploy pinado Dockerfile.postgres, conferir health e tentar uma sessão existente pelo painel. Só após authenticated retomar demais. Depois restaurar PG_RESTORE_CONNECTIONS=true para próximos boots e documentar resultado. Ainda não declarar resolvido neste registro. Se houver405 novamente, investigar compatibilidade/IP/handshake, sem apagar authkeys ou fazer upgrade major às cegas. Ambiente Railway Agent não habilitado; tentativa de execução remota recusou com 'Turn on the agent dashboard to start runs from outside it'; alteração feita/revisada no checkout local.

### Recuperação em produção confirmada — 01/12/2026
Deploy f2dda4d0-3774-4652-867e-b31b766e0bbf da revisão cbabd27f1d0cad0a316d69ba48dc93070f5e96dc confirmado SUCCESS. Logs seguros confirmam PostgreSQL iniciado e versão de protocolo configurada 2.3000.1056670190. Fonte pinada nesse commit, branch preparacao/postgresql e Dockerfile.postgres mantidos. WA_WEB_VERSION fixada explicitamente; NÃO substituir por busca automática a cada conexão.
Canário com sessão existente autenticou sem QR. Depois foram retomadas pelo painel as outras sessões recuperáveis: resultado final observado no dashboard = 24 instâncias ativas, 21 autenticadas, fila0. São 20 sessões empresariais recuperadas sem novo pareamento mais a instância pessoal de teste reativada/pareada com QR pelo próprio Arroba durante a operação. Não atribuir esse pareamento manual ao agente.
Exceção: instância 2c4be33d (rótulo Matheus) retornou 401 após a conexão voltar a ser aceita; runtime informou sessão encerrada e novo QR necessário. A rotina existente de logout401 invalidou/removeu credenciais dessa instância conforme desenho; não houve logout/reset/exclusão manual. Não é correto dizer que todas voltaram sem QR ou que todas as credenciais de todas as sessões continuam válidas. Próxima ação humana: responsável pelo número parear essa instância no painel com QR. Instâncias 234d21c5 e 500b9a92 permanecem desconectadas como antes, sem autenticação anterior; não foram forçadas a conectar.
Hipótese de incompatibilidade de versão corroborada operacionalmente: antes do ajuste 405 persistia, após apenas configurar versão candidata do WhatsApp, 20 sessões existentes autenticaram e o usuário confirmou geração/pareamento de QR na sessão de teste. Isso comprova recuperação do caminho de conexão, não explica isoladamente o evento503 inicial nem todos os erros de decifragem. Nenhum envio de teste foi disparado pelo agente; contador de envios subiu com tráfego normal, sem homologação individual de ACK/webhook de cada número.
PG_RESTORE_CONNECTIONS foi false apenas no boot canário. Após recuperar, variável voltou a true com skipDeploys=true, sem reiniciar conexões recuperadas; valerá no próximo boot. WA_WEB_VERSION permanece2.3000.1056670190. Código/fila, PostgreSQL, volume, chave original e configuração TLS preservados. Próximo: parear Matheus, acompanhar estabilidade e novo envio/recebimento com responsáveis; resolver emissão de material sensível por logs libsignal em mudança própria e manter backup/retention/carga/consolidação main pendentes. Se versão WA voltar a mudar, usar configuração explícita validada e canário; não atualizar major às cegas nem apagar auth-state por405.

## 01/12/2026 — Proteção automática de conexões implementada (deploy pendente)
Implementados detector/coordenador PostgreSQL, canário para incompatibilidade405, auditoria persistente, pausaadministrativa e cache de protocolo verificado no volume; sem migração de schema. Ver PROTECAO-CONEXOES.md para critérios/limites. Novos métodos internos de transporte isolam versão candidata e retêm fila da sessão até validação; não são expostos à integração externa. Runtime carrega cache privado somente se baselinecoincidir. Sem edição/publicação de código por IA; erros desconhecidos só alertam.
Monitor HTTPS independente preparado em Dockerfile.watchdog, com estado durável e SMTP referenciado; sem acesso ao banco/sessões. Ainda falta publicar arquivos, instalarflags/deploy principal e provisionar monitor separado. A implantação causa breve reconexão e deve preservar PG_RESTORE_CONNECTIONS=true, versão atual fixada2.3000.1056670190, Dockerfile.postgres e volume/chave originais. Não afirmar proteção ativa antes dos checks do deploy. Destinatário mantém o já cadastrado até resposta do usuário à pergunta sobre alertas adicionais. Não forçar incidente/desconexão em produção para teste.

### Validação local da proteção
117 testes PostgreSQL aprovados,1 ensaio Docker real opcional ignorado;2 testes de monitor externo aprovados. Cobrem também fila em quarentena do canário/liberação/cancelamento, método interno recusando sessão saudável, APIguard restritaadmin/CSRF, pausa persistente e flagsruntime. SintaxeJS conferida. Nenhuma queda/mensagem real provocada pelos testes. Preparado para deploy principal com WA_GUARD_ENABLED=true e WA_GUARD_AUTO_RECOVER=true, baselineatualpreservada. Monitor externo será provisionado em serviço próprio, sem banco/chaves de sessão. Monitorar deploy e confirmar card/status antes de declarar ativo.

### Implantação inicial e refinamento de queda escalonada
Primeira revisão8b6741a8fa90088a275927190ab65b4e7df66538 implantada: appa9003023-f13e-415e-8631-9dcf50c60521 e monitor60023c7e-69ee-45b3-a5a8-c92eb1795308, ambosSUCCESS. Card confirmou Monitorando/recuperaçãohabilitada; pausa e reativação reais auditadas no painel às09:38Brasília. Dashboard manteve24ativas/21autenticadas/fila0. Não houve simulação de queda coletiva real.
Monitor WA-Disponibilidade criado no mesmo projeto/produção, service2b2f88dc-6898-425e-ae4d-1fed14cc668b, volume84580d1a-1aa6-427e-8736-3516b5e3ded3 montado/watchdog-data,1000MB,0.25GBRAM/0.5vCPU, sem domínio público. SMTP por referênciasaoWA-Arroba; fallbackdestinatáriomantémocadastroanterior. Não publicar valoresdeSMTP.
Revisão final inclui405 confirmado suficiente mesmo com outros erros/emreconexão, coorte405até15min após canário para quedaescalonada e adoção da versão validada nas tentativas normais futuras. Padrões diferentes ficam fora. Consulta externa de destinatário por endpoint dedicado somenteleitura com credencial256bits em env: não dá acesso às APIs administrativas/instâncias nem ao banco. Cache do destinatário persiste para alertar se o app cair. UI passa a mostrar última verificação e versão do protocolo.
Validação final:120testesPGaprovados,1ensaioDockeropcionalignorado;2testesmonitoraprovados. Pendentes somente publicar revisãofinal e conferir ambosdeploys/status/log de sincronização. Credencial nova não deve aparecer em chat/GitHub/docs. WA_WEB_VERSIONatual/PG_RESTORE_CONNECTIONStrue/volume/chave originais mantidos; guardflagsenabled/auto=true. Nenhumaalteração deschema.

### Proteção ativa — revisão final confirmada em produção
Revisão deda7afee702652d561da5433cd42bd7f5b2656f implantada/pinada nos dois serviços. App: deploy3640fa24-68c2-403f-b7a3-7353faab691c SUCCESS. Monitor: deploy519a07a3-3cfc-434c-84b7-d8670f47f3f1 SUCCESS. Logs do monitor confirmaram alvo disponível e destinatário sincronizado ao cadastro administrativo, sem revelar endereço/credenciais. Sondas pós-deploy: ready/health200; guard e watchdog/settings401 sem autenticação.
Painel autenticado confirmou Monitorando, recuperaçãoautomática habilitada, última verificação01/12 09:46:27Brasília e protocolo2.3000.1056670190. A pausa/retirada reais feitas na revisão inicial persistiram no log (09:38:01/02), com atorAdministrador; estadofinal não pausado. Dashboard apósrevisãofinal:24ativas,21autenticadas,fila0. Nenhumaqueda coletiva ou mensagem de teste provocada no ambiente real.
WA_GUARD_ENABLED/WA_GUARD_AUTO_RECOVER/PG_RESTORE_CONNECTIONS=true e baseline WA_WEB_VERSION preservada. WA_WATCHDOG_TOKEN (app) e WATCHDOG_SETTINGS_TOKEN (monitor) são credencial dedicada/ref, somente leitura do destinatário; nenhum acesso a conversas/instâncias/deploy. Segredos somente em variáveisRailway. SMTPmonitor por refs aoapp. Volumeapporiginal preservado; monitorvolume separado1000MB. Cacheprotocoloverificado só será criado após canário futuro bem-sucedido.
Validação final120testesPG+2monitoraprovados,1ensaioDockeropcionalignorado;35testesdirecionados anteriores também aprovados. Não foi forçada falhaSMTP/quedaHTTP real para disparar e-mail; envio de notificações e recuperação automática completa validados com mocks, enquanto boot/heartbeat, pausaauditada, autenticaçãoAPI e sincronização de configuração foram verificados em produção. Não declarar recuperação universal/IAdeautopublicação ou garantia deentrega/disponibilidade total.
Próximos: acompanhar primeiro incidente natural, revisar falsospositivos/limiares com evidência, confirmar e-mail adicional do Arroba caso deseje, parearMatheus se ainda pendente, segundo canal e monitor emoutroprovedor, supressãosegura delibsignal, backup/restore e carga100+/1000. Agente de correção de código em sandbox ainda não implementado. Este commit documental não exige reiniciar serviços pinados.


### Central de IA/HOMOLOG — preparação isolada, sem novo deploy de produção
Em 01/12/2026 o Arroba autorizou diagnóstico por OPEN_AI_KEY e solicitou HOMOLOG isolado com agente de correção/testes, relatórios e aprovação de releases pelo painel antes de produção. Confirmou número exclusivo para testes e fará QR quando disponível. Branch `homolog/central-ia` deriva de 6d10204ab31f9cbdcf3e331887f43577839e1750; produção permaneceu saudável no deploy49088bc8-8f2d-43df-b8c8-8f18d4bfb84f após usuário adicionar chave.
Preparados cliente OpenAI limitado a metadados e saída validada, ledger de diagnóstico com limite persistente1/hora/4por24h, card administrativo e teste fictício, gatilhos não bloqueantes em incidentes desconhecidos, observabilidade segura de webhook com instância/evento/HTTP/rede/timeout e consolidação5min. WA_AI_ENABLED precisa ativação explícita; chave sozinha não ativa. Nenhuma alteração de schema ou de sessões. Nenhuma chamada real OpenAI executada; nenhum novo deploy de produção.
Leia [HOMOLOG-IA.md](HOMOLOG-IA.md) para implementação, estado, arquitetura de aprovação e próximos passos. Executor de código, ambiente HOMOLOG, homologação real e broker/botão funcional de publicação ainda pendentes. Não afirmar que a IA já modifica código ou publica versões. Criar HOMOLOG vazio, sem duplicar variáveis/dados da produção. Conector não oferece criação de ambiente; navegador requer login para essa etapa. Publicação de produção somente após resultado concreto em HOMOLOG e aprovação do Arroba.
O usuário também forneceu log: checkpointnormal;105falhasfinaiswebhook;erroscriptográficoscontador>2000, que não indicam problema de relógio nem prova de queda coletiva. Não apagar sessões. Novos diagnósticos de webhook não estão ativos em produção até deploy aprovado.


### Abas administrativas e validação local
Administração Geral organizada em5abas (Alertas/e-mail, Proteção, Quedas, Segurança, IA/HOMOLOG), uma área visível e carga sob demanda. Troca preserva rascunhos/filtros; teclado com setas/Home/End, sem scrollhorizontal de abas no mobile. Verificação com Chromium e PostgreSQL sintético em390/680/1440px: todasabas, cargatardia, preservaçãorascunho, teclado, resultadoIAescapado e ausência deoverflow/errosJS aprovados. SuitePG:130aprovados,1ensaioDockeropcionalignorado. Nenhuma chamada real OpenAI nem deploynovo de produção; executor/publicação ainda não implementados. Preparação salva na branchhomolog/central-ia.


### Abas publicadas em produção — 01/12/2026
Arroba aprovou publicar somente as abas e continuar o fluxo. Revisão visual971135dff273060dbaab8124231a782b25a50c44 promovida para preparacao/postgresql e pinada no WA-Arroba. Deploy4963ee6a-ce0b-45e4-86be-48dff1d0a116 SUCCESS em01/12 às17:11:43Brasília. Verificação posterior: /api/ready200 oktrue, /api/health200 oktrue e /app.js200 comabas eIAapenasplaceholder. Railway confirmou app/banco/monitorOnline,1réplica cada,semfalhasrecentes/alertaspendentes. Volumeoriginal, Dockerfile.postgres, comandoPG, variáveis e configuração da proteção preservados. Monitorpermanece pinado emdeda7afee702652d561da5433cd42bd7f5b2656f, semredeploy.
CentralIA/webhook/runnernãoforam publicados: somente public/app.js,public/style.css e documentação diferem da revisão anterior. Não declararhomologaçãoWhatsAppreal ounúmero deconexões verificadas neste deploy: sondas confirmam serviço/banco/propriedade, não entrega porinstância.
Próximo: destravarautenticaçãoRailway para criarHOMOLOGvazio eprovisionarbanco/volume/chave/númerotesteisolados. PreparaçãoIA permanece na branchhomolog/central-ia,semchamadaOpenAIreal,semexecutor/autodeploy/botãofuncionaldepublicação. Código futuro deve preservar estasabas publicadas. Commitdocumental posterior não exige redeployporque fonte estápinada.


### HOMOLOG provisionado privadamente — 01/12/2026
Ambiente vazioHOMOLOG criado e verificado: a85be781-cc85-4f7d-91f5-da9d00c7c417. Novos serviços exclusivamente nesse ambiente: WA-Homolog (7648aac8-b2b6-4411-8e15-5bb79b894a2b) e WA-Homolog-DB (022ad7d8-cc13-4e2a-888b-92e59f55f1d4). Volumesnovos appf90c745a-4766-4e5b-b167-3630320d420a (/app/data,1000MB) eDB28cddc3f-55bd-49bc-8042-7ad7682f70c2 (/var/lib/postgresql,1000MB), região us-east4-eqdc4a, cada serviço0.5GBRAM/0.5vCPU. Produção não alterada. Revisão automática rejeitou domínio público antes dos controles; mantido privado, semTCPproxy/domínio, PUBLIC_URLreservadahttps://wa-homolog.invalid. Não contornar a recusa por UI/outraAPI. Só solicitar exposição do painel após verificarautenticação/bloqueios e obteraprovação explícita doArroba.
Preparados Dockerfile.homolog-db (PostgreSQL18/TLSobrigatório emhost), Dockerfile.homolog e entrypointHOMOLOG com IDs fixos,host/db exclusivos,bootstrap apenas em banco vazio,role wa_homolog_runtime restrita,master.key nova e credencial/CA0600 emvolumepróprio. Certificados exclusivos comSANwa-homolog-db.railway.internal; cadeia verificada localmente; certificado de servidor expira30/05/2027 (planejarrotação antes); CAexpira01/12/2027. Valores/chaves/senhas somente variáveisRailway/arquivostemporáriosprotegidos, nuncaGitHub/chat. Nenhuma variável/sessão/credencial deprodução copiada. Não buscar nempublicarHOMOLOG_ADMIN_PASSWORD: usuário pode consultá-la na própria variávelRailway quando loginestiverliberado, ou definirsenha própria porfluxoseguro.
HOMOLOG bloqueia por padrão todosdestinatários ewebhooks. HOMOLOG_TEST_PHONES (até10números separadosporvírgula) precisaautorização dosnúmerosdeteste; HOMOLOG_WEBHOOK_ORIGINS (até5origensHTTPS) somenteorigensdeteste. Checa destinatárioantesdebaixarmídia/consultar/enviar e novamenteapósnormalização; reações/exclusões tambémbloqueadas. SMTP/S3/OpenAI ausentes; guard/restauraçãoautomática/IAdesativados até testes. Número exclusivoconfirmado peloArroba ainda nãoinformado/pareado. Diagnóstico usa OPEN_AI_KEYsomentequandoadicionado noenvcorreto eWA_AI_ENABLEDativado; não copiarsegredo daprodução.
24testesdirecionados depolítica/transporte aprovados; suítecompleta134aprovados/1Dockeropcionalignorado. Deploysapp/DBainda pendentes neste registro. Próximo: concluirsuíte, publicarbranchHOMOLOG, deployDB+appprivados, confirmarTLS/rolerestrita/schema/401semcredencial nas sondasinternas, obteraprovação domínio/pareamento/allowlist evalidarOpenAI fictício; só então implementarexecutor/CIeaprovaçãodeSHA. Falhaswebhook/descriptografia continuampendentes: novoslogsatribuíveispreparadosnabranch,nãopublicadosemprodução; nãodeletarsessõesnemreenviarmensagensautomaticamente.


### HOMOLOG operacional, painel liberado com autorização — 01/12/2026
Revisão c4e66ef388a3a810942f90f153118b0ee05c75b5 implantada somente nos novos serviçosHOMOLOG. DBdeploy7fd74390-3925-45fb-a6b2-4d333d92c661 SUCCESS. Appprimeirodeploy2f2eb4b8-70b3-4e25-8cd0-2e740eeadb9a SUCCESS; logreal confirmou bancoisolado/TLSvalidado/runtimerestrito/APIssemsessãorecusadas. Credenciais debootstrap superadmin e senha runtime foram removidas das variáveisoperacionais doapp (campos vazios); reinícioverificado ccdeb680-0b53-4cee-bcf9-e97afc7b4d67 SUCCESS usandoarquivo0600 existente. Cópiaslocaistemporárias desegredos removidas; nenhumsegredo publicado.
Após controlesverificados eaprovaçãoexplícitadoArroba, domínioHOMOLOG autorizado pelo mesmoconector: https://wa-homolog-homolog.up.railway.app/ , id15fb9db8-61de-4976-97e1-11e5f8d66ccd. Recusainicialdeexposiçãofoiresolvidacomcontroles+autorizaçãosemcontorno. PUBLIC_URLatualizada eallowlist do númerodeteste fornecido(finaI9612) cadastrada apenasemenv; não registrar númerocompleto emGitHub/relatóriosIA. Appredeploy211b9f94-b4d7-404b-969a-3e16413236b6 SUCCESS. Sondasexternas: ready/health200oktrue, dashboardeIA401semcredencial. Banco permanece privado, semdomínio nemTCPproxy. Railwayconfirmou2serviçosOnline/1réplica cada/semfalhas oualertas. Browsermostroulogin comidentificaçãoMFWhatsAPIHOMOLOG.
Conta inicialMaster paraArroba usa seu e-mail de loginRailway; senha inicial está somente na variávelHOMOLOG_ADMIN_PASSWORD desse serviçoHOMOLOG (não copiarvalor parachat/GitHub). Login peloformulárioseguro ainda pendente; apóslogin criarinstânciadeteste/parearQRcomnúmeroexclusivo, validardestinatáriocanônicoe envio/recebimento/ACK antesdeconcluirhomologaçãoWhatsApp. Não foi enviada mensagem de teste nem pareada sessão atéeste registro.
IA permanece desativada e semOPEN_AI_KEY emHOMOLOG; chaveadicionada pelo usuário emprodução não foi copiada. Depois deconfigurá-la noambientedeteste, executar1diagnósticofictícioauditado elimitado. Executorautônomo deedição/CI, fila ebotãodeaprovaçãoderelease/brokerdeprodução ainda não implementados. Nãoafirmarcorreçãoautomáticauniversal. Falhas reais dewebhook/descriptografia continuamnaprioridade de investigação: loggeratribuível emHOMOLOGpreparado mas nãopublicadoemprodução; não resetarwa_keys nemreenviarmensagens porlogsemprova.
Validação local134testesPGaprovados/1Dockeropcionalignorado e24direcionados; segurança debootstrap confirmada noPGrealdeHOMOLOG. Produçãopermanece pinada971135dff273060dbaab8124231a782b25a50c44, deploy4963ee6a-ce0b-45e4-86be-48dff1d0a116, semalteraçõesduranteprovisionamento. Novoscommitsdocumentais não exigemredeploy.


### Login e diagnóstico seguro de sessões — 01/12/2026
Login real de HOMOLOG validado pelo formulário seguro; instância exclusiva 6abb881f criada, ainda sem pareamento e sem mensagens. Número autorizado permanece somente na allowlist de variáveis, sem publicação. Preparada proteção dos logs conhecidos do libsignal: descarta objetos de sessão/chaves, identificadores remotos e stacks; registra apenas categoria, contagem e ID interno da instância (unknown quando não atribuível). Avisos de erro têm deduplicação de cinco minutos; rekey rotineiro é informativo. Nenhuma alteração em criptografia, credenciais ou reenvio. Isso melhora privacidade e diagnóstico, não corrige a causa dos erros de descriptografia. Novos testes específicos aprovados; deploy desta alteração somente em HOMOLOG, a confirmar. Produção permanece no SHA 971135dff273060dbaab8124231a782b25a50c44. Próximos: parear número exclusivo, validar ACK/envio/recebimento e configurar OPEN_AI_KEY diretamente no serviço HOMOLOG para teste fictício. Executor de edição/CI e aprovação de release continuam pendentes.

Deploy HOMOLOG confirmado: 6cc9859b-607a-4dfc-aa8e-0651d010f053 SUCCESS, SHA 24ce75fc2b7a532439ae93a55981c558d5750928. Proteção de logs publicada somente no app de testes; banco e produção não redeployados. Pareamento QR segue pendente.


### Pareamento e OpenAI validados em HOMOLOG — 01/12/2026
Arroba concluiu o pareamento por QR; painel confirmou instância 6abb881f conectada com o número exclusivo autorizado (não publicar telefone completo). OPEN_AI_KEY cadastrada pelo usuário diretamente em HOMOLOG; nenhum valor lido, copiado ou publicado. WA_AI_ENABLED=true e PG_RESTORE_CONNECTIONS=true; allowlist e bloqueio de webhooks mantidos. Deploy c0ab7a39-1af9-4b87-a01d-4283364a6603 SUCCESS. Painel após reinício confirmou 1 instância/1 conectada, sem novo QR, zero mensagens e zero na fila. Preserva sessão criptográfica; envio/recebimento/ACK de mensagem real ainda não validados.
Primeira tentativa de teste coincidiu com reinício e retornou Application failed to respond; após deploy concluído, relatório estava vazio (nenhuma análise reservada), e teste foi executado pelo botão do painel. Diagnóstico real OpenAI com dados fixos SYNTHETIC_TEST concluído às18:13:03 Brasília, registro54e85a11719ca9e68d8d1cf3; relatório persistiu ao navegar. Resposta separou fatos/hipótese/baixa confiança/evidências ausentes/testes ainda não executados. Sem conversas, telefones, tokens ou logs brutos enviados. Limites 1/hora e4/24h continuam ativos; não repetir teste para contornar orçamento.
Estado atual: IA consultiva validada em HOMOLOG. Guard automático e auto-recovery permanecem desativados em HOMOLOG; produção conserva seu guard anterior, sem receber novo módulo IA. Executor autônomo de edição/CI, validação de artefato, fila de aprovações e publicação de SHA exato em produção ainda PENDENTES. Não afirmar que IA já corrige/publica automaticamente nem que falhas webhook/descriptografia estão resolvidas. Próximo: implementar fluxo de proposta/teste/evidência/aprovação e validar mensagens apenas com número exclusivo. Commits documentais não exigem deploy.


### Fluxo de planos e autorização vinculada a evidências — 01/12/2026
Implementado release-flow no ledger instance_activity existente, sem alteração de schema. Novos diagnósticos concluídos preparam automaticamente um plano; diagnósticos antigos têm botão Preparar plano de homologação. Preparação concorrente é idempotente por diagnóstico. Planos exibem checklist de testes automatizados, boot isolado, envio/ACK e recebimento WhatsApp, histórico e estados aguardando evidências/aprovação, testes reprovados, rejeitado, autorizado e expirado. Planos de SYNTHETIC_TEST são sempre proibidos de autorizar produção.
Backend de decisão exige Admin Master ativo, sessão, Host/CSRF e hash do manifesto exato. O manifesto vincula plano/diagnóstico, SHA candidato, SHA anterior para retorno, digest sha256 do artefato, execução, quatro resultados e prazo de24h. Alteração de hash, decisão repetida/concorrente, evidência incompleta/velha/futura ou plano encerrado são recusados. Evidências só podem entrar por verificador confiável injetado no servidor; NÃO há rota HTTP para navegador/IA declarar testes como aprovados. Registro de autorização é separado de publicação: nenhuma rotina deste módulo executa comandos, edita código ou faz deploy.
Nesta composição real, verificador e publicador NÃO estão configurados: aprovação permanece bloqueada e nenhuma credencial de produção foi adicionada. UI apresenta Revisar e aprovar apenas quando todas as condições e Master forem satisfeitas; revisão exibe SHA/digest/retorno/prazo e registra decisão. Próximo: executor isolado para mudanças, CI com identidade verificável e evidências reais de WhatsApp; depois broker restrito de publicação/rollback que revalide base vigente, validade e artefato antes de agir. Não confundir estrutura de aprovação implementada com fluxo automático operacional.
Validação: 143 testes PostgreSQL aprovados, zero falhas, um Docker opcional ignorado; seis novos testes cobrem persistência/concorrência, autenticação/CSRF, falsificação de evidência, Master, hashes, expiração e bloqueio de simulação. UI com PG sintético e navegador local aprovada em390/680/1440px, sem scroll horizontal, texto IA escapado e rascunhos/teclado preservados; manifesto longo testado apenas em fixture, não evidência real. Publicação somente em HOMOLOG pendente neste registro. Produção permanece inalterada.


### Continuidade e CI observável de HOMOLOG — 02/12/2026
Confirmado o deploy da etapa anterior: 908ee505-6167-47c1-b678-6b022e803e95 SUCCESS, SHA3810c189e7829da8b79f6476a5be1ea66c821070. Na validação de01/12 o painel criou plano demonstrativo6e9b597064e06edd832428d6 para diagnóstico54e85a11719ca9e68d8d1cf3; checklist permaneceu pendente e aprovação bloqueada por simulação. Sessão de teste continuou conectada após deploy. A primeira aba ficou com timeout interno do navegador; nova aba no mesmo navegador validou página normalmente, sem novo login ou chamada OpenAI.
O workflow PostgreSQL existente agora inclui pushes de homolog/central-ia, preservando preparacao/postgresql, e ignora commits somente documentais. Actions oficiais fixadas por SHA; token somente contents:read, checkout sem credencial persistida. Executa suítes existentes e PostgreSQL com pipefail, build da imagem PG, bloqueio de ativação implícita, banco descartável/TLS/permissões/restore; na branch HOMOLOG também build de Dockerfile.homolog e recusa de boot sem contexto isolado, em container sem rede e filesystem read-only. Guarda logs exclusivamente sintéticos e image-ID por7dias em artifacthomolog-ci-evidence. Image-ID não é artefato de produção nem prova de WhatsApp real.
Implementado observador público read-only da API GitHub: origem/repo/workflow/branch/SHA/tentativa fixados, timeout/limite de tamanho/cache2min, single-flight, checagem de seis etapas e recusa de fork/revisão diferente/etapas ausentes ou duplicadas/paginação incompleta. Nunca lê logs, segredos, respostas de webhook nem conversas. Endpoint administrativo POST /api/general-admin/ai/ci exige sessão/Host/CSRF/corpo vazio; navegador não fornece SHA, URL ou resultado. SHA vem de RAILWAY_GIT_COMMIT_SHA somente no ambiente literalHOMOLOG. Resultado observado é projetado e auditado sem duplicar clique em cache; UI identifica revisão/status/link e etapas em português.
CI observado não preenche manifesto de verificação e NÃO libera aprovação/publicação. Coletor independente de evidências reais, executor de mudanças e broker restrito de produção continuam pendentes. Se GitHub limitar a consulta ou não houver execução, registra indisponível/não encontrada e mantém bloqueios. Produção não recebe novo código. Próximo: publicar/acompanhar CI real desta revisão, conferir tela e sessão; depois integrar teste real WhatsApp e atestação independente para habilitar aprovação.
Validação local:148 testes PG aprovados/zero falhas/1Dockeropcional ignorado na suíte completa, mais6 testes direcionados do observador/HTTP aprovados (inclui novo testeHTTP após iniciar a suíte). UI CI+planos com PG sintético passou em390/680/1440px, texto IA escapado, checklist de simulação bloqueado, sem scrollhorizontal. YAML validado. Consulta pública real para SHA anterior retornou not_found corretamente, pois o workflow ainda não incluía a branchHOMOLOG naquela revisão. Deploy/CI desta etapa ainda a confirmar neste registro.
Fontes de implementação: https://docs.github.com/en/rest/actions/workflow-runs e https://docs.github.com/en/rest/actions/workflow-jobs ; variável de revisão: https://docs.railway.com/variables/reference .

Primeiro deploy CI observável confirmado: f461de44-d867-4fd1-8201-8485df0649f7 SUCCESS, SHA2f3a3c6d16a5b8273792dcd22dee5e26449062cb. Login seguro no navegador revalidado em02/12; instância exclusiva continua conectada, agora com1 registro de mensagem no contador (conteúdo/ACK não consultados, sem afirmar validação de envio/recebimento). UI identificou SHA correto e consultou execução real46884366381. CI interrompeu nos testes legados:63/64aprovados, BMP falhou por FFmpeg ausente no runner. Não é prova de defeito em produção, cujos Dockerfiles já instalam FFmpeg. Etapas seguintes foram skipped; corrigido observador/UI para mostrar não executado, sem aprovar. Workflow passa a instalar FFmpeg antes dos testes. Observação/erro permaneceu auditado e aprovação bloqueada.9testes direcionados (observador/HTTP/conversãoBMP) aprovados e UI390/680/1440revalidada. Nova execução CI/deploy desta correção ainda pendente neste registro.

### Checkpoint de continuidade — 02/12/2026
Criado CONTINUIDADE.md e referência na raizAGENTS.md. Deploy atual ac1ddc11-aa8d-4460-9545-ae71c5c9028f SUCCESS, SHA89145d85b1bdbbb303718e4506cfab29f03cd349. CI46885245807 ainda prepara FFmpeg; log ao vivo confirmou downloads Ubuntu em andamento, sem erro observado nessa etapa até este registro.64testes legados e26direcionados finais aprovados localmente. Não declarar CI aprovado antes de resultado terminal e todas as etapas exigidas. Nenhuma mudança em produção.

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


### 03/12/2026 — Publicação imutável preparada

Contrato OCI, revalidação da aprovação e núcleo image-only preparados/testados, sem deploy ou ativação. Consulte [PUBLICACAO-IMUTAVEL.md](PUBLICACAO-IMUTAVEL.md) e a última seção do histórico para critérios e pendências. Produção permanece inalterada; automação completa ainda não habilitada.


### Validação final da etapa — 03/12/2026

As quatro CIs passaram sem etapas puladas: bootstrap47169102276, peer47169102203, sandbox47169102214 e PostgreSQL47169114945. Nenhum deploy nesta etapa. O índice de retomada também está na main em documentacao/ESTADO-ATUAL.md. Consultar o histórico para SHAs e limites; integração operacional de assinatura/registro/broker permanece pendente.


### 03/12/2026 — Registro privado e atestação de HOMOLOG iniciados

Nova branch infra/imagem-homolog para builder fixo. Imagem ghcr.io/arrobajunior/wa-arroba-homolog-proof, privada; fonte fixada em 5be21940f6eb833dfd02e6f4d7ad4633b607f9e0, CI47169114945/attempt1 e blob5eee61be conferidos por REST. Não há entrada livre de revisão/Dockerfile/registro. Workflow usa GITHUB_TOKEN temporário com escopo do job e OIDC; não usa segredo do app, Railway ou banco, não faz deploy e não muda visibilidade. Actions fixadas por SHA. Evidência declara scope=homolog_bootstrap e production_eligible=false. Validação criptográfica será feita por gh attestation verify com identidade/revisão/ref do builder fixadas; análise do JSON posterior não substitui assinatura. Sete testes locais da política passaram; execução real do build/registro/assinatura ainda precisa ser conferida. O verificador de release Ed25519 não foi adaptado para aceitar automaticamente este recibo Sigstore; ponte independente/política de candidato sobre produção continuam pendentes.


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
