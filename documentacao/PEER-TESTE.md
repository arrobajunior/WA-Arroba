## Estado atual — 03/12/2026,14:01 Brasília

O peer privado e o painel estão implantados. Pareamento e sincronização de desafio/resposta da mesma conta foram confirmados; recibos seguem pendentes. O serviço agora inclui o ensaio restrito abaixo, além do pareamento. As notas anteriores de pairing_only/preparação são históricas. Não há envio arbitrário, verificação de entrega entrecontas nem aprovação automática de produção.

# Ponta privada de teste do WhatsApp

Status03/12/2026: deploy do painel epeer autorizado e concluído comSUCCESS. A sessão do navegador expirou; validação do estadoHMAC/QR e pareamento ainda pendentes. Não pedir novamente autorização desse deploy nem novas chaves. Leia o último registro de CONTINUIDADE.md antes de agir.

WA-Probe-Peer é pairing_only: possui sua própria sessão criptografada e seu próprio volume, sem API de envio. Não compartilha as chaves das instâncias de atendimento. O processo usa flock para impedir dois donos da sessão, recusa perda/corrupção da chave e descarta root antes de abrir rede ou credenciais. A restauração usa apenas sua própria sessão; volume novo ficaidle até pedido Master. Não reseta automaticamente em logout ou conta incorreta.

O serviço não tem domínio ouTCP público. O painel fala com host interno fixo; HMAC autentica requisições e respostas, nonce e prazo impedem repetição. Chave dedicada já staged, separada do segredo doWA-Reparo. Sem acesso a credenciaisGitHub/Railway/OpenAI/banco/SMTP/S3. Número e versãoWA vêm de referências aoHOMOLOG. SomenteMaster solicita pareamento/QR; pedido é auditado com autoria e resultado. QR nunca vai ao histórico ou console. A imagem da modal é responsiva e a consulta termina após2min/fechamento.

Isso prepara uma ponta independente, mas não implementa nem comprova um teste de ida/volta. Não liberar produção por estado conectado. A futura prova precisa de desafio imprevisível, recibo externo autenticado ligado à revisão/artefato,ACK real e mensagem recebida. O controlador de correções não pode produzir suas próprias provas. Publicador e credenciais de deploy permanecem separados do código candidato; automação de reparos continua desativada.

Código: automation/probe-auth.mjs,peer-config.mjs,peer-controller.mjs,peer-protocol.mjs,peer-runtime.mjs; scripts/start-probe.mjs mantém travaOS na vida inteira do processo. Tests: probe-auth.test.mjs,peer.test.mjs,controleMaster empostgres/control-api.test.mjs,runtime.test.mjs. CI: .github/workflows/peer-readiness.yml.

Fluxo após deploy aprovado: AdministraçãoGeral→IA e homologação→Ponta independente de teste→Conectar número de teste/verQR. Escanear SOMENTE com o número exclusivo final9612. A sessão atual pode ser substituída se necessário,conforme autorização do Arroba. Produção não faz parte desse pareamento.


## 03/12/2026 — ponte privada e QR verificados no painel HOMOLOG

- Login Master concluído e painel acessível. A instância de teste anterior 6abb881f permaneceu conectada; nenhuma sessão de produção foi alterada.
- Na aba IA e homologação, a ponta independente respondeu ao painel com `Aguardando pareamento`, número exclusivo final 9612. A ponte privada assinada respondeu normalmente.
- A ação Master `Conectar número de teste / ver QR` foi executada; a imagem do QR ficou visível no modal. Conteúdo do QR, credenciais e mensagens não foram copiados para documentação ou logs de trabalho.
- Próximo passo: usuário ler o QR pelo WhatsApp exclusivo de teste e conferir estado conectado. Geração do QR não comprova pareamento nem envio/resposta.
- Continua pendente implementar e comprovar desafio real de mensagem/ACK; executor corretivo/publicação automática permanecem inativos. Não apresentar automação completa como pronta.


## 03/12/2026,14:01 Brasília — sincronização real confirmada, recibos pendentes

Ajuste de recepção publicado: peer820bb6b61c109f12dfe4bc9e6a4c877996ecf735 eapp8685ef830821190ec25362ceca2e5985c1155dfc. CIpeer47156255105/job144430981917 SUCCESS no pai935cce6862d515b5f9245269a754f6a926155748; compare-commits confirmou que o filho820 altera APENASpostgres/transport.test.mjs (assertdeausência: adapterretornaundefined, não null), sem código/runtime da imagempeer. Sandbox47156388182/job144431547610 SUCCESS no820; PG47156398795/job144431548400 SUCCESS no868, todas as etapas de testes/imagens/TLSreal aprovadas. Regressão local14testes e ensaiofila/append passaram após corrigir essa expectativa doadapter no teste.

Patchab1e146d-abb1-472a-80d9-b77ff135bf30 (5alterações de fonte, somenteHOMOLOG) aplicado. Peer787568be-13c2-4142-b97b-c31dcd278f72 SUCCESS14:00:35.311; appbc4fc050-c20a-4472-aa41-26480ca30557 SUCCESS14:00:46.267; ambos1réplica. MesmoDB/WA-Reparo; nenhuma chave nova, sessão removida ou credencial lida. AUTOMATION_ENABLED=false continua noWA-Reparo.

Segunda execução real742af493e2fa0bb2d344e7de: started_at1796317297570/finished_at1796317299163 (14:01:37.570→14:01:39.163). UI confirmou `Sincronização confirmada · recibo pendente`, challenge_seen=true, reply_received=true, sender_ack=pending, peer_reply_ack=0, error=null. Revisões vinculadas app8685ef830821190ec25362ceca2e5985c1155dfc/peer820bb6b61c109f12dfe4bc9e6a4c877996ecf735. Auditoria persistida naabaSegurança: registro102, probe.completed, autoriaArrobaHOMOLOG, resultado/depois completo; solicitação/fechamento separados noledger. Contadorespeer: notify1,append0,unreadable0,exact1,self1. Portanto NÃO atribuir o sucesso especificamente a um eventoappend: a alteração também normalizou identidadeLID/comdispositivo e leitura de wrappers. Mensagem do aplicativo foi correlacionada pelo ID real da fila, não sópelo texto; resposta recebida porID/corpo/data no banco.

Resultado é state=sync_verified_ack_pending/mode=same_account_sync: prova sincronização real entre dispositivos da MESMA conta, sem prova deACK deentrega entre contas diferentes. Nenhum release.verified/manifesto aprovado/publicação emprodução foi gerado. Não limpar primeira tentativa78f410b00238d70bab2fcae4 (incomplete/PROBE_TIMEOUT) nem reenviar mensagens antigas. Foram consumidos2dos4ensaios/24h. Preservar sessões conectadas e evitar novos ensaios sem mudança/necessidade concreta.

Produção reconferida após oteste: app4963ee6a-ce0b-45e4-86be-48dff1d0a116,DB254e77ad-30b4-40ff-a7ac-d40cc2a2ff9d,monitor519a07a3-3cfc-434c-84b7-d8670f47f3f1, todosSUCCESS/online, semstaged/erros. Painel para revisar: https://wa-homolog-homolog.up.railway.app/#general-admin →IA e homologação. Mensagens/QR/segredos/conversas não foram copiados para docs.

Próximos passos: integrar verificador independente de evidências/artefato por revisão; não promover este smoke de mesma conta como entrega independente. Para evidência deentregaentrecontas será necessário segundo número exclusivo e integração controlada, sem reutilizar númerosdeatendimento. Implementar composição do executor/plano restrito com proposta real e ambiente descartável, broker separado com credencial mínima deprodução, aprovaçãoMaster da versãoexata e rollbackmonitorado. Esses passos continuam pendentes: não apresentar automação completa como100%pronta.
