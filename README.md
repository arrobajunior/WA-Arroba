# WhatsApp API

Gateway WhatsApp com comandos compatíveis com a interface UltraMsg, painel USER/ADMIN/Master e retransmissão temporária de mídias. O sistema cliente é responsável pelo arquivamento definitivo dos arquivos.

- ADMINs veem e gerenciam todas as instâncias. USERs só acessam suas próprias instâncias.
- O Admin Master original não pode ser excluído, bloqueado ou rebaixado; só o próprio Master edita sua conta.
- Texto, imagem, áudio, voz, vídeo, documento, figurinha, localização, contato/vCard e reações.
- Fila por prioridade, IDs numéricos, consulta e ACK, webhooks e configuração nos caminhos UltraMsg.
- Arquivos novos passam por memória temporária; não são gravados em S3 ou SQLite.
- Credenciais de conexão persistem criptografadas para permitir reconexão.

Veja [comandos, diferenças e limites](COMPATIBILITY.md) e [implantação/configuração](DEPLOYMENT.md). Não há declaração de paridade integral com o serviço proprietário; screenshot não está disponível e o cache de histórico/contatos é limitado à sessão sincronizada.

## Desenvolvimento

Node >=24.15, FFmpeg e as dependências de package-lock.json. Execute `npm ci --ignore-scripts` e `npm test`. Para rodar, configure ADMIN_EMAIL, ADMIN_PASSWORD (primeira execução) e PUBLIC_URL no acesso externo, depois `npm start`.

Não é uma integração oficial da Meta. Pareamento e entrega com número real e homologação do cliente precisam de validação operacional.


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

Contrato OCI, revalidação da aprovação e núcleo image-only preparados/testados, sem deploy ou ativação. Consulte [PUBLICACAO-IMUTAVEL.md](documentacao/PUBLICACAO-IMUTAVEL.md) e a última seção do histórico para critérios e pendências. Produção permanece inalterada; automação completa ainda não habilitada.


### Validação final da etapa — 03/12/2026

As quatro CIs passaram sem etapas puladas: bootstrap47169102276, peer47169102203, sandbox47169102214 e PostgreSQL47169114945. Nenhum deploy nesta etapa. O índice de retomada também está na main em documentacao/ESTADO-ATUAL.md. Consultar o histórico para SHAs e limites; integração operacional de assinatura/registro/broker permanece pendente.


### 03/12/2026 — Registro privado e atestação de HOMOLOG iniciados

Nova branch infra/imagem-homolog para builder fixo. Imagem ghcr.io/arrobajunior/wa-arroba-homolog-proof, privada; fonte fixada em 5be21940f6eb833dfd02e6f4d7ad4633b607f9e0, CI47169114945/attempt1 e blob5eee61be conferidos por REST. Não há entrada livre de revisão/Dockerfile/registro. Workflow usa GITHUB_TOKEN temporário com escopo do job e OIDC; não usa segredo do app, Railway ou banco, não faz deploy e não muda visibilidade. Actions fixadas por SHA. Evidência declara scope=homolog_bootstrap e production_eligible=false. Validação criptográfica será feita por gh attestation verify com identidade/revisão/ref do builder fixadas; análise do JSON posterior não substitui assinatura. Sete testes locais da política passaram; execução real do build/registro/assinatura ainda precisa ser conferida. O verificador de release Ed25519 não foi adaptado para aceitar automaticamente este recibo Sigstore; ponte independente/política de candidato sobre produção continuam pendentes.


### 03/12/2026 — Privacidade do pacote confirmada como bloqueio

Run independente47174649714/job144497057702 confirmou assinatura com identidade do builder fixada, mas a checagem posterior falhou: PACKAGE_METADATA name=wa-arroba-homolog-proof,type=container,visibility=public. A expectativa inicial de pacote privado não se confirmou: a vinculação ao repositório público herdou acesso público. Preservar os runs com FAILURE; não chamar a etapa de validação completa nem usar a imagem em produção. O build recebeu somente o código público fixado, sem variáveis, banco, conversas, sessões ou chaves de produção.

Correção: builder deixa de rodar automaticamente em push; gate agora rejeita também pacote ausente, exigindo um pacote privado previamente confirmado ANTES de publicar qualquer imagem. Nove testes locais passaram, incluindo rejeição de pacote ausente/público. Não houve outro build, exclusão, alteração de visibilidade, deploy ou variável nesta correção.

Próximo bloqueio concreto: provisionar pacote separado privado sem herdar o repositório público. Para isso, cadastrar no GitHub Actions um secret PRIVATE_GHCR_PUBLISH_TOKEN com PAT classic específico de write:packages (sem repo/delete:packages). Não enviar a chave ao chat; não reaproveitar a chave OpenAI ou copiar segredos do WA-Reparo. Esse secret é requisito de uma etapa de provisionamento futura, ainda NÃO conectada ao workflow atual. Depois de confirmar privacidade e conceder leitura mínima ao builder/verificador/Railway, atualizar o destino fixo e validar nova imagem/assinatura independentemente. Não relaxar o gate privado para aceitar o pacote público nem transformar a prova de bootstrap em aprovação de release.

Produção reconsultada online, sem mudanças: app4963ee6a, monitor519a07a3, DB254e77ad. A automação completa continua desligada e depende ainda de recibos WhatsApp assinados, adapters/broker e aprovação Master autenticada. Referência de trabalho desta etapa: branch infra/imagem-homolog, documentacao/IMAGEM-HOMOLOG.md.
