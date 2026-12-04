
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

# Imagem privada de HOMOLOG e atestação

Workflow .github/workflows/homolog-image.yml na branch infra/imagem-homolog. A fonte é fixa na revisão HOMOLOG 5be21940f6eb833dfd02e6f4d7ad4633b607f9e0; o workflow consulta a CI47169114945, exige attempt1, revisão/branch/repo/blob exatos e todas as etapas concluídas sem skips. Constrói Dockerfile.homolog em checkout separado sem credenciais persistidas, publica somente ghcr.io/arrobajunior/wa-arroba-homolog-proof e usa tags por execução, sem latest.

A imagem é privada por padrão e a política recusa pacote existente público. Após publicar, confere novamente a visibilidade privada. A credencial de publicação é temporária do próprio job; não é a chave do usuário guardada no WA-Reparo. O workflow não recebe variáveis do app, banco, WhatsApp ou Railway.

O digest produzido é assinado por actions/attest@v4 (SHA fixado), com identidade OIDC do GitHub. Predicate customizado homolog-bootstrap/v1 contém fonte real, CI de origem e identidade do builder. O workflow deve verificar a assinatura, subject, tipo, identidade e SHA/ref do builder pelo gh attestation verify; só depois aplica a política adicional de JSON. Arquivos de evidência têm retenção de 7 dias. A verificação de JSON isolada NÃO verifica assinatura.

Esta é uma imagem real de infraestrutura de HOMOLOG, com production_eligible=false. Não é um candidato restrito baseado na produção e não pode ser aprovado/promovido. O núcleo de release Ed25519 continua fechado: é preciso adapter independente que valide a atestação GitHub e a política de candidato, além do recibo assinado do WhatsApp, antes de compor o release final. Não mudar o validador para aceitar booleans ou JSON cru.

Não há deploy automático nesta fase. Para a Railway baixar futuramente uma imagem GHCR privada será necessário acesso de leitura ao pacote, separado do token de escrita do CI e do executor. Nunca tornar a imagem pública como atalho e nunca colocar credenciais em Dockerfile, build-args, docs ou chat. Serviços atuais, banco, volumes, sessões e AUTOMATION_ENABLED=false são preservados.

Fontes oficiais: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry ; https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations ; https://cli.github.com/manual/gh_attestation_verify .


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
