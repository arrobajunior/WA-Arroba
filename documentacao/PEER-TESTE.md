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
