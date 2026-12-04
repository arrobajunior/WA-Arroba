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

# Coleta e validação de recibos no painel — 04/12/2026

## Preparação

Branch `preparacao/coletor-recibos`, derivada da preparação dos recibos. Não aplica deploy por push. Produção e volumes/sessões atuais são preservados. O coletor não habilita o verificador de release nem o publicador.

## O que o painel passa a fazer

O ensaio entre contas consulta o recibo assinado pela ponta depois que os IDs e os ACKs de envio/resposta foram correlacionados pelo servidor. A chave é fixada na configuração de HOMOLOG; o coletor não consulta `receipt-status` para escolher a própria chave de confiança.

- Valida Ed25519, fingerprint configurada, revisão esperada do peer, nonce, IDs reais do desafio/resposta e horários exatos do ensaio.
- Recibo ausente, inválido, indisponível, vencido ou de outra revisão não é mostrado como assinatura confirmada.
- O recibo completo e o contexto ficam no histórico privado existente. A consulta do painel retorna apenas um resumo, sem envelope, IDs internos de mensagens ou chave pública.
- A conclusão e sua auditoria são gravadas na mesma transação. A assinatura continua pendente na interface até o commit; falha de auditoria impede um resultado confirmado.
- Após reinício, a assinatura é verificada de novo a partir do registro, usando o pin atual. Validade máxima de 15 minutos a partir do início; mudança da chave/revisão ou ausência da evidência invalida o resumo. Não reenvia mensagens para tentar obter sucesso.
- A consulta HTTP é administrativa e somente GET, sem parâmetros de chave/recibo. Navegador não pode fornecer evidência ou selecionar a âncora de confiança.

A interface separa entrega de mensagens e assinatura do recibo. O contrato permanece `peer_events_only/release_eligible=false`: não atesta digest, implantação ou processamento do aplicativo e não libera produção.

## Como fixar a chave sem confiar na ponte compartilhada

1. Implantar somente a revisão testada no peer de HOMOLOG, com `PEER_RECEIPTS_ENABLED=true`. O arquivo da chave fica no volume exclusivo; não transportar sua chave privada.
2. Conferir SUCCESS e revisão efetivamente executada na Railway. Ler apenas o evento `peer.signing_public_info` nos logs desse deployment e serviço exatos. O evento contém algoritmo, fingerprint, chave pública e revisão; não contém chave privada/número/conversas.
3. Validar o formato Ed25519 e recomputar a fingerprint da chave pública. Exigir revisão do evento igual à revisão real/testada; recusar metadados conflitantes. Um evento de deploy falhado, logs de outro serviço ou a chave devolvida pela ponte não servem como âncora.
4. Cadastrar no WA-Homolog, atomicamente, os três campos públicos abaixo e implantar o painel testado. Não existe botão para aceitar chave recebida do aplicativo.

| Serviço | Campo | Conteúdo |
| --- | --- | --- |
| WA-Probe-Peer / HOMOLOG | `PEER_RECEIPTS_ENABLED` | `true`, somente após autorização da implantação |
| WA-Homolog / HOMOLOG | `HOMOLOG_PEER_PUBLIC_KEY_BASE64` | Chave pública PEM em base64, conferida via Railway |
| WA-Homolog / HOMOLOG | `HOMOLOG_PEER_KEY_ID` | SHA-256 do SPKI/DER da chave pública |
| WA-Homolog / HOMOLOG | `HOMOLOG_PEER_EXPECTED_REVISION` | Revisão real/testada do peer |
| WA-Homolog / HOMOLOG | `HOMOLOG_CI_BRANCH` | `preparacao/coletor-recibos`, origem fixa dos testes desta etapa |

Configuração parcial, fingerprint incorreta, chave não pública/Ed25519, falta do modo entre contas ou ambiente fora do HOMOLOG são recusados antes de inicializar o app. Nenhum token novo é necessário. Os campos da chave são públicos; a chave privada nunca entra no app ou no executor.

## Implantação e ensaio a preparar após CI

Conferir inventário e mudanças pendentes antes de aplicar. Primeiro peer, chave pública conferida no deployment e depois painel com o pin; não aplicar mudanças de outros serviços. Preservar os volumes existentes e todas as credenciais/sessões. Usar branch de snapshot apontando à revisão de código testada para evitar que mudanças documentais posteriores mudem a cabeça usada pela Railway; conferir a revisão executada mesmo assim. Esse procedimento não substitui o futuro deploy OCI por digest de produção.

O deploy dos serviços reais de HOMOLOG exige confirmação específica antes de `accept-deploy`. Preparar código, testes e patch revisável primeiro. Não publicar em produção. Se a implantação falhar, preservar dados e revisar/reverter somente o serviço afetado; não apagar chave, sessão ou mensagens.

Após ambos saudáveis e pin confirmado, executar um novo ensaio autorizado nos dois números exclusivos, dentro do limite existente. Conferir entrega/ACKs, assinatura persistida, fingerprint e resultado após recarregar. Não assinar o teste de 03/12 retroativamente nem reenviar mensagens de entrega incerta.

## Verificação da preparação

Revisão de código `82769f6c1223ea8045e23b5aa22b665cbd27c2d3`, [PR #6](https://github.com/arrobajunior/WA-Arroba/pull/6). Rodada ampla local final: **245 aprovados, zero falhas, um opcional ignorado** (246 casos). A verificação TCP/TLS opcional local foi executada separadamente e passou no CI.

- [CI peer 47397477976](https://github.com/arrobajunior/WA-Arroba/actions/runs/47397477976), job145266754447: SUCCESS,77 testes, imagens peer/painel, autenticação privada, boot sintético isolado, chave0600 e lock de sessão. Nenhuma etapa pulada.
- [CI PostgreSQL 47397478076](https://github.com/arrobajunior/WA-Arroba/actions/runs/47397478076), job145266753817: SUCCESS; suíte existente e PostgreSQL, builds das duas imagens, guardas de ativação e ensaio real descartável de TCP/TLS, permissões, concorrência e dump/restore passaram. O caso opcional da suíte foi repetido separadamente com sucesso.
- UI em DOM sintético: confirmação, chave diferente/desabilitada, expiração, escopo e escape HTML passaram.

## Estado operacional após CI — 04/12/2026

Somente preparado, sem aplicar: patch Railway `b0b8a33b-169d-499f-b5df-0e23cf4a0ee6`, ambiente HOMOLOG `a85be781-cc85-4f7d-91f5-da9d00c7c417`. Inventário revisado: cinco campos, um único serviço `WA-Probe-Peer` (`08a24b04-6cfe-4dca-a7e7-140c64f1fca4`), sem mudança de volume, banco, rede ou outro serviço; não destrutivo. Origem `homolog/snapshot-recibos-82769f6` no SHA de código acima e `PEER_RECEIPTS_ENABLED=true` somente pendentes. Não mover essa branch de snapshot.

Próxima autorização concreta: implantar exclusivamente HOMOLOG, primeiro peer; validar revisão e chave pública nos logs do deployment correto; depois configurar os três pins públicos e a branch de CI no WA-Homolog e implantar a mesma revisão testada; com serviços saudáveis, executar um novo ensaio nos números exclusivos dentro do limite de4/24h. Antes de cada aplicação conferir que não surgiram mudanças de terceiros. Nenhum token novo é necessário.

Nenhum deploy, chave real ou mensagem WhatsApp foi criado por esta etapa. As variáveis ativas não foram alteradas: há somente o patch pendente acima. Produção conferida em `4963ee6a-ce0b-45e4-86be-48dff1d0a116` SUCCESS, sem mudanças pendentes e volume preservado. Recibos continuam limitados a eventos do peer; automação completa/publicador e produção permanecem bloqueados.
