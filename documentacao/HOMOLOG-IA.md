# Central de IA e homologação

## Estado em 01/12/2026

Produção permanece na revisão de proteção previamente implantada, com a chave OPEN_AI_KEY adicionada pelo usuário. A chave sozinha não ativa diagnóstico nem executor.

Branch de preparação: `homolog/central-ia`, criada a partir de `6d10204ab31f9cbdcf3e331887f43577839e1750`. Não mover a branch de produção nem alterar sua origem sem aprovação do Arroba.

Implementado nesta preparação:

- Cliente OpenAI Responses com saída estruturada validada, endpoint fixo, timeout de 35s, resposta máxima de 128 KiB, `store:false`, até 2400 tokens de saída e sem ferramentas de execução.
- Aceita exatamente `OPEN_AI_KEY`. Diagnóstico depende de `WA_AI_ENABLED=true`; modelo configurável via `OPENAI_DIAGNOSTIC_MODEL`, padrão `gpt-6.1-terra`. Ausência da chave não impede boot/operação do WhatsApp.
- Somente projeção de metadados: classificação, motivo enumerado, quantidades, limiar, códigos HTTP numéricos e versão do protocolo. Não recebe logs brutos, nomes, telefones, mensagens, tokens, URLs, credenciais ou chaves Signal.
- Uma tentativa por hora e quatro por janela móvel de 24 horas, incluindo testes, com reserva transacional anterior à chamada e deduplicação persistente por incidente. Sem retry automático do provedor. Reinício não zera orçamento. Limites de tokens/requisições não equivalem a um teto financeiro: configurar também orçamento no provedor.
- Guarda aciona diagnóstico consultivo em padrão desconhecido, versão sem candidato mais novo ou recuperação interrompida. Análise não bloqueia transporte/recuperação; não diagnostica cada mensagem ou queda individual.
- Registro imutável `ai.started`, `ai.diagnosed`, `ai.failed` em `instance_activity`, sem alteração do schema. Uma tentativa interrompida por reinício permanece registrada; não é reinterpretada como correção bem-sucedida.
- Card administrativo com relatórios/evidências/hipóteses/testes propostos e teste com dados fictícios. APIs exigem admin ativo e sessão/CSRF. O navegador não pode fornecer logs, comandos ou código para o teste.
- Webhooks passam a identificar instância, evento, categoria HTTP/rede/timeout, status HTTP quando existente, três tentativas e impressão digital do destino. Não registram endereço, payload ou resposta do destinatário. Falha consolidada no log administrativo por instância a cada 5 minutos, além do aviso técnico em stdout/stderr por entrega falhada. Essas falhas não acionam a recuperação de versão nem a IA automaticamente.

Ainda NÃO implementado/ativado:

- Ambiente Railway HOMOLOG provisionado e aplicação/banco/volume nele.
- Diagnóstico OpenAI validado com chamada real na chave do usuário.
- Agente de edição de código, pesquisa externa automática, executor isolado de testes ou corretor de infraestrutura.
- Propostas de release verificadas, notificações de aprovação, botão de publicação funcional ou broker de deploy/rollback.
- Nova versão publicada em produção. O card desta branch informa expressamente que execução/publicação estão em preparação.

Não apresentar testes propostos pela IA como executados. Não afirmar que esse módulo pesquisa atualizações externas: não há web search nessa chamada.

## Arquitetura aprovada pelo usuário

1. Detector identifica queda coletiva e preserva os fatos técnicos. A proteção conhecida de protocolo já existente continua separada.
2. IA analisa os fatos. Para causa desconhecida abre um trabalho de investigação em ambiente isolado.
3. Planejador propõe alteração em uma branch própria. Executor sem acesso a produção testa o commit exato.
4. HOMOLOG recebe esse commit com banco/volume/contas/chave e número de teste próprios.
5. Relatório reúne causa provável, evidências, diff, testes realmente executados, limitações, risco e rollback.
6. Somente após validação completa surge uma aprovação para o Admin Master/Arroba no painel. Um texto da IA ou um teste unitário isolado não libera produção.
7. Aprovação autoriza SHA exato, digest dos resultados, configuração e baseline de produção observada. Expira e perde validade se código/configuração/baseline mudarem.
8. Um broker separado publica apenas esse artefato aprovado, acompanha saúde e sessões e registra o resultado. Falhas interrompem a publicação; rollback depende de compatibilidade de schema/dados.

A IA deve ter autonomia de edição em HOMOLOG dentro de limites de custo/tempo/escopo. Ela não deve receber credenciais de produção nem poder conceder a si própria aprovação. Alterações de infraestrutura e código sempre aguardam aprovação humana para produção. Ajuste conhecido de protocolo continua sujeito à política já existente, com canário e estabilidade; não é um agente genérico de deploy.

## Separação obrigatória

| Recurso | Produção | HOMOLOG |
|---|---|---|
| Banco/role | Banco atual e usuário restrito preservados | Banco novo, role restrita própria, sem restore de clientes |
| Volume/chave | /app/data atual, não recriar | Volume vazio e master.key nova |
| WhatsApp | Números de clientes | Número exclusivo confirmado pelo Arroba; pareamento por QR posteriormente |
| Mensagens/webhooks | Integrações reais | Destinos de teste permitidos, sem notificações para sistemas reais |
| SMTP/bucket | Configuração atual | Caixa/armazenamento de teste, nunca reutilizar escrita em produção |
| IA/CI | Somente metadados para diagnóstico | Planejador e executor separados; testes não recebem chave da IA/GitHub/deploy |
| Publicação | Broker autenticado e aprovação vinculada | Agente só pode publicar no ambiente de teste |

Criar HOMOLOG vazio. **Não duplicar o ambiente de produção**: a duplicação copia variáveis e pode colocar segredos/origens de produção no teste. Não copiar wa_keys, filas, master.key, credenciais, sessões do painel ou dados pessoais. Cada instância de produção deve continuar com um único dono do transporte.

A ferramenta Railway connect-service-source ao vivo pode aplicar a origem a todos os ambientes. Em serviços compartilhados entre ambientes, alterar a origem somente com configuração explicitamente restrita a HOMOLOG (staged + accept nesse ambiente) e verificar a configuração de produção após a operação. Nunca apontar globalmente o serviço para a branch de teste.

## Pré-requisitos para continuar

- Acesso à configuração dos ambientes Railway: conector atual oferece inventário/configuração, mas não criação direta de ambiente. Navegador chegou ao projeto e exigiu login; nenhuma mudança foi aplicada.
- Criar HOMOLOG vazio e conferir seu ID. Provisionar banco/volume e chave novos; preparar schema/invariantes e role restrita somente no banco novo. O runtime atual deliberadamente recusa conexão com superusuário ou schema ausente.
- Configurar credenciais administrativas de HOMOLOG por canal seguro. Não copiar sessão/senha de produção e não enviar segredos pelo chat.
- Subir branch em HOMOLOG; ativar diagnóstico inicialmente lá e validar uma chamada fictícia com a chave configurada no ambiente apropriado. Não copiar/revelar OPEN_AI_KEY via ferramenta para transportá-la.
- Parear o número exclusivo e validar envio, recebimento, ACK, webhook de teste, reconexão e reinício. Aguardamos apenas essa ação humana quando o ambiente estiver pronto.
- Implementar runner de código e CI confiável com artefatos assinados/atestados. Separar planejamento que usa chave de testes que executam código gerado. Política de arquivos impede alterar workflows/permissões/aprovações e protege segredos.
- Implementar fila de releases e broker com credencial exclusiva, destino permitido fixo, bloqueio concorrente, expiração, idempotência e validação do SHA/digest/baseline antes e após autorização.
- Implementar painel de aprovação/rejeição e notificação. Testar usuário comum/admin/master, CSRF, replay, revisão alterada, testes falsificados/falhos, publicação duplicada, rollback e recuperação após restart.
- Apresentar resultado concreto ao Arroba e pedir a aprovação final para a primeira publicação em produção. Não publicar automaticamente durante esta preparação.

## Logs enviados em 01/12

Arquivo fornecido pelo usuário contém 17 inícios/17 conclusões de checkpoint, 105 avisos finais de falha de webhook, 27 avisos de tentativa de descriptografia e 27 erros de contador (texto repetido duas vezes por linha), mais três avisos de substituição de sessão por prekey. Não equivalem a 27 mensagens únicas perdidas ou 105 clientes afetados: o registro antigo não contém IDs para concluir isso.

Checkpoints são rotina do PostgreSQL; stderr não torna uma mensagem LOG um erro do banco. Falha de webhook é ausência de confirmação da notificação na integração, não prova de falha de envio ao WhatsApp; processamento pelo destino ainda pode ter ocorrido antes de um timeout. O erro de contador refere-se à cadeia criptográfica, não à data/hora do servidor. Não resetar sessões como resposta automática.

Fontes técnicas: código local `postgres/transport.mjs`, `node_modules/libsignal/src/session_cipher.js` (checagem de diferença >2000); PostgreSQL https://www.postgresql.org/docs/18/runtime-config-logging.html ; OpenAI https://developers.openai.com/api/docs/guides/structured-outputs e https://developers.openai.com/api/docs/models/gpt-6.1-terra .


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
