## Recibos da ponta independente — preparação validada em 04/12/2026

[PR #5](https://github.com/arrobajunior/WA-Arroba/pull/5), branch `preparacao/recibos-peer`, código `236479ed7014197caf1b8bd81c98901acdc36804`: assinatura Ed25519 dos eventos próprios, armazenamento exclusivo de chave, consultas autenticadas e validação com pin externo preparados. 102 testes locais passaram. [CI 47350553305](https://github.com/arrobajunior/WA-Arroba/actions/runs/47350553305) SUCCESS: 67 testes remotos, ambos os builds e boot isolado sem rede com chave sintética 0600/API privada/sessão exclusiva passaram, sem etapas puladas.

Não houve deploy, variável, chave real, sessão ou WhatsApp alterado. `PEER_RECEIPTS_ENABLED` não foi ativado nos serviços reais nesta etapa. O contrato `peer_events_only/release_eligible=false` não atesta imagem/deploy/processamento do aplicativo e não substitui evidência completa de release. O teste antigo não é assinado retroativamente.

Próximo: composição confiável para fixar chave pública/contexto e coletar o recibo no painel; só então implantação específica em HOMOLOG e novo ensaio dentro do orçamento. Guia atual: [RECIBOS-PEER.md](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/recibos-peer/documentacao/RECIBOS-PEER.md). A imagem privada de bootstrap anterior continua verificada; automação completa segue desligada. Registros abaixo são históricos.

## Etapa em preparação — recibos assinados da ponta WhatsApp (04/12/2026)

[PR #5](https://github.com/arrobajunior/WA-Arroba/pull/5), branch `preparacao/recibos-peer`, revisão `a7d98e256567e56e3da7b95ed5c280407c90983a`: assinatura Ed25519 de eventos próprios, chave exclusiva do peer, consulta autenticada e validação por fingerprint externo preparadas. 101 testes locais passaram; [CI 47349704000](https://github.com/arrobajunior/WA-Arroba/actions/runs/47349704000) em conferência. Guia: [RECIBOS-PEER.md](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/recibos-peer/documentacao/RECIBOS-PEER.md).

Ativação começa desligada. Nenhum deploy, chave real, variável, sessão ou WhatsApp alterado. O recibo é `peer_events_only/release_eligible=false`, não atesta imagem/deploy/processamento do aplicativo e permanece recusado como evidência completa de release. O relatório HMAC antigo não é convertido em prova final; o teste antigo não é assinado retroativamente. Após CI: composição confiável para pin/contexto/coletor e só então implantação específica em HOMOLOG e novo ensaio dentro do orçamento.

## Ponto atual — vínculo automático resolvido em 04/12/2026

[Build 47346261105](https://github.com/arrobajunior/WA-Arroba/actions/runs/47346261105) e [verificador independente 47346758390](https://github.com/arrobajunior/WA-Arroba/actions/runs/47346758390) SUCCESS: pacote privado, owner=arrobajunior, repository=null após publicação e assinatura, sem desvinculação manual. 20 testes locais e 17+3 testes no CI passaram. Corrigida autenticação do registro para o token clássico package-only cadastrado; GITHUB_TOKEN permanece packages:read e assina via OIDC. O mecanismo de vínculo automático do GITHUB_TOKEN é documentado oficialmente.

Imagem atual `ghcr.io/arrobajunior/wa-arroba-homolog-private@sha256:ded3c49757dd6ff1b26f84c7cad0dc54027dbfff7ac229397bd41bd138c4c4b2`, fonte5be21940, builder49442235. Apenas homolog_bootstrap/production_eligible=false. Gatilhos restritos do builder agora podem rodar com essa separação de credenciais e todos os gates; a antiga necessidade de unlink manual foi resolvida. O verificador desta prova ainda fixa cada imagem/run/revisão em código.

Nenhum deploy, variável Railway, sessão ou WhatsApp foi alterado nesta etapa. Próximo: assinatura de recibos na ponta independente WhatsApp, chave fora do aplicativo/IA/candidato; depois adapters/broker/aprovação/retorno. Automação completa ainda NÃO habilitada. Continuidade em [infra/imagem-homolog — IMAGEM-HOMOLOG.md](https://github.com/arrobajunior/WA-Arroba/blob/infra/imagem-homolog/documentacao/IMAGEM-HOMOLOG.md). Registros anteriores abaixo são históricos.

## Conferência final da imagem — 04/12/2026

[CI independente 47344869974](https://github.com/arrobajunior/WA-Arroba/actions/runs/47344869974) SUCCESS na revisão `9e2c495c1bd64166b7d2f534aead7773e63a9b01`: três testes do verificador e todas as etapas reais de assinatura/origem/digest/metadados passaram. Pacote privado, owner=arrobajunior, repository=null. 18 testes locais passaram. Continuidade atual em [infra/imagem-homolog — IMAGEM-HOMOLOG.md](https://github.com/arrobajunior/WA-Arroba/blob/infra/imagem-homolog/documentacao/IMAGEM-HOMOLOG.md).

A imagem de bootstrap continua inelegível para produção. Publicação/assinatura reintroduziu vínculo que precisou de remoção manual; novos builds automáticos seguem bloqueados até resolver isso. Produção e HOMOLOG sem deploy ou variável alterados. Próximos componentes: candidato sobre base de produção, recibos WhatsApp assinados, adapters/broker/aprovação autenticada/retorno. Histórico de falhas preservado abaixo.

## Última validação — 04/12/2026

Arroba autorizou acesso Actions Write do WA-Arroba somente ao pacote privado, sem Admin. Imagem `ghcr.io/arrobajunior/wa-arroba-homolog-private@sha256:3323f50df19d0ca6ac2ed6f6559faa2b979831c746481c40d64d73fe93f35b2b` construída e assinada; [verificador independente 47344176666, tentativa 2](https://github.com/arrobajunior/WA-Arroba/actions/runs/47344176666/attempts/2) SUCCESS confirmou assinatura/origem/digest/pacote privado sem vínculo. Não é imagem elegível para produção; `production_eligible=false`.

O pacote reapareceu vinculado ao repositório durante a rodada, embora continuasse privado e com herança desmarcada. Vínculo removido pela UI; acesso Actions Write preservado. Builder 47343715419 FAILURE e tentativa 1 do verificador FAILURE permanecem no histórico. Novos builds automáticos bloqueados enquanto a criação desse vínculo não for resolvida. Não relaxar a política nem chamar o fluxo inteiro de automatizado.

Continuidade: [infra/imagem-homolog — IMAGEM-HOMOLOG.md](https://github.com/arrobajunior/WA-Arroba/blob/infra/imagem-homolog/documentacao/IMAGEM-HOMOLOG.md). 18 testes locais passaram, incluindo fixação da identidade do verificador; CI da revisão adicional em conferência. Nenhum deploy, variável Railway, sessão ou WhatsApp alterado. Próximo: candidato sobre produção, assinaturas WhatsApp, adapters/broker/aprovação/retorno; acesso de leitura Railway ainda não configurado.

## Retomada — 04/12/2026

O usuário confirmou cadastro de PRIVATE_GHCR_PUBLISH_TOKEN. Pacote separado `wa-arroba-homolog-private` criado por marcador estático sem código do app; API e UI confirmaram privado e sem vínculo com repositório público. [Run 47342698839](https://github.com/arrobajunior/WA-Arroba/actions/runs/47342698839) SUCCESS, 8 testes de provisionamento no CI. Não é imagem executável ou aprovação de release.

Continuidade mais recente: [infra/provision-private-package — IMAGEM-HOMOLOG.md](https://github.com/arrobajunior/WA-Arroba/blob/infra/provision-private-package/documentacao/IMAGEM-HOMOLOG.md). Seleção de WA-Arroba em Manage Actions access preparada, não enviada: concessão Read/Write do workflow somente ao pacote aguarda confirmação do usuário. Depois adaptar builder/verificador, validar nova imagem em HOMOLOG e continuar recibos/adapters/broker/aprovação/retorno. Nenhum deploy, variável Railway, sessão ou WhatsApp alterado nesta etapa. Os runs antigos de imagem continuam FAILURE; produção segue na revisão anterior.

# Estado atual e retomada — 03/12/2026

Este índice na branch main indica onde está o trabalho atual. Os documentos antigos nesta branch são históricos e não descrevem sozinhos a produção vigente. Não faça deploy de main por supor que ela contém as últimas correções.

| Assunto | Fonte atual |
| --- | --- |
| Continuidade completa da automação | [preparacao/executor-ia — CONTINUIDADE](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/executor-ia/documentacao/CONTINUIDADE.md) |
| Histórico e evidências | [preparacao/executor-ia — HISTORICO](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/executor-ia/documentacao/HISTORICO.md) |
| Próximos passos e limites de publicação | [PUBLICACAO-IMUTAVEL](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/executor-ia/documentacao/PUBLICACAO-IMUTAVEL.md) |
| Preparação do painel HOMOLOG | [homolog/central-ia](https://github.com/arrobajunior/WA-Arroba/tree/homolog/central-ia) |
| Código vigente de produção | [preparacao/postgresql](https://github.com/arrobajunior/WA-Arroba/tree/preparacao/postgresql), revisão executada 971135dff273060dbaab8124231a782b25a50c44; reconferir na Railway |

## O que já foi confirmado
- PostgreSQL está em uso na produção. A referência antiga a SQLite nestes documentos corresponde ao histórico anterior à migração.
- HOMOLOG separado, com sessões exclusivas de teste, painel autenticado e ponta WhatsApp independente.
- Entrega e resposta reais entre contas exclusivas confirmadas no ensaio b37cdb074918ef3275fbd586, log de segurança 118; ACK device/3.
- Código de contrato OCI, verificador independente e núcleo de publicação com aprovação Master preparado/testado. Código não equivale a ativação.
- Produção, volumes, banco e sessões foram preservados. A automação completa ainda não está pronta: AUTOMATION_ENABLED=false no WA-Reparo.
- Nenhum serviço foi atualizado na etapa de contrato OCI; mudanças de main neste commit são apenas documentação.

## Próximo passo concreto
Concluir registro de imagem e atestação independente, assinatura dos recibos WhatsApp, adapters de leitura e broker image-only separado, ligação autenticada da decisão Master e retorno monitorado. As pendências e os critérios estão no guia PUBLICACAO-IMUTAVEL da branch de preparação. Não usar relatórios HMAC do aplicativo como prova final nem promover branches inteiras. Verificar a revisão e o digest efetivamente executados, não apenas o pino da configuração.

## Como pedir a outra IA para continuar
“Abra arrobajunior/WA-Arroba. Leia AGENTS.md e documentacao/ESTADO-ATUAL.md na main; depois abra a branch preparacao/executor-ia e leia documentacao/CONTINUIDADE.md, HISTORICO.md, ROADMAP.md e PUBLICACAO-IMUTAVEL.md. Confira commits, CI e deploys atuais na Railway antes de operar. Continue apenas as etapas de HOMOLOG/preparação; produção exige a aprovação concreta do Master. Preserve volumes, sessões e segredos.”


### 03/12/2026 — Privacidade do pacote confirmada como bloqueio

Run independente47174649714/job144497057702 confirmou assinatura com identidade do builder fixada, mas a checagem posterior falhou: PACKAGE_METADATA name=wa-arroba-homolog-proof,type=container,visibility=public. A expectativa inicial de pacote privado não se confirmou: a vinculação ao repositório público herdou acesso público. Preservar os runs com FAILURE; não chamar a etapa de validação completa nem usar a imagem em produção. O build recebeu somente o código público fixado, sem variáveis, banco, conversas, sessões ou chaves de produção.

Correção: builder deixa de rodar automaticamente em push; gate agora rejeita também pacote ausente, exigindo um pacote privado previamente confirmado ANTES de publicar qualquer imagem. Nove testes locais passaram, incluindo rejeição de pacote ausente/público. Não houve outro build, exclusão, alteração de visibilidade, deploy ou variável nesta correção.

Próximo bloqueio concreto: provisionar pacote separado privado sem herdar o repositório público. Para isso, cadastrar no GitHub Actions um secret PRIVATE_GHCR_PUBLISH_TOKEN com PAT classic específico de write:packages (sem repo/delete:packages). Não enviar a chave ao chat; não reaproveitar a chave OpenAI ou copiar segredos do WA-Reparo. Esse secret é requisito de uma etapa de provisionamento futura, ainda NÃO conectada ao workflow atual. Depois de confirmar privacidade e conceder leitura mínima ao builder/verificador/Railway, atualizar o destino fixo e validar nova imagem/assinatura independentemente. Não relaxar o gate privado para aceitar o pacote público nem transformar a prova de bootstrap em aprovação de release.

Produção reconsultada online, sem mudanças: app4963ee6a, monitor519a07a3, DB254e77ad. A automação completa continua desligada e depende ainda de recibos WhatsApp assinados, adapters/broker e aprovação Master autenticada. Referência de trabalho desta etapa: branch infra/imagem-homolog, documentacao/IMAGEM-HOMOLOG.md.
