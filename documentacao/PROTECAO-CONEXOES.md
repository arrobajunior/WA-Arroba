# Proteção automática de conexões — primeira versão

## Escopo

Esta proteção recupera um padrão conhecido de incompatibilidade de protocolo (queda coletiva seguida de erro405). Não é uma IA com permissão para editar código ou publicar versões arbitrárias. O caminho conhecido troca a versão de protocolo em memória, confirma uma sessão e retoma as demais sem novo deploy. Erros desconhecidos,401/440, QR necessário, falhas de persistência ou perda de propriedade exigem intervenção. Não há promessa de disponibilidade total do WhatsApp.

## Regras

- Verificação a cada30s; guarda inicial30s. Considera somente instâncias ativas, dono ativo e conexão anterior.
- Queda coletiva: pelo menos3 instâncias E30% das elegíveis com evento técnico de queda nos últimos120s. Usa os eventos existentes; não promove reconexões breves a incidentes por conta própria. Interrupções manuais e desativações não contam.
- Alertas individuais e tolerância60s continuam. Há também registro/alerta coletivo, deduplicado por1h; o padrão pode evoluir de503 para405 sem bloquear a posterior recuperação.
- Aguarda as tentativas normais terminarem: pelo menos o limiar de sessões precisa estar efetivamente desconectado. Só executa o caminho automático quando o próprio subgrupo com último código405/sourceWhatsApp/statusdisconnected atinge o limiar mínimo e percentual. Sessões com outros erros ou ainda tentando reconectar ficam fora da intervenção.
- Consulta somente `https://web.whatsapp.com/sw.js`, com timeout10s, sem redirects e limite5MB. Valida revisão numérica e exige versão posterior à atual; falha da consulta não altera configuração.
- Uma única tentativa coletiva por hora, registrada antes de iniciar e preservada no ledger após reinício.
- Testa somente UMA sessão já afetada; nunca desconecta uma saudável para testar. Mantém fila de saída dessa sessão retida até autenticar e ficar estável30s; timeout90s.
- Só então grava versão verificada, promove em memória e libera a fila. Após validar o canário, inclui também sessões com405 confirmado nos últimos15min, para abranger uma queda escalonada. Nunca inclui erros desconhecidos ou desconexão manual. Retoma as demais sessões elegíveis uma de cada vez, intervalo5s e validação30s em cada uma. Não envia mensagens de teste.
- A cada etapa confere proprietário do processo, dono/instância ativos e episódio aberto. Mudança manual, QR/401, perda do canário ou outro erro interrompem a execução. Não há logout/reset automático. O comportamento preexistente para logout401 do WhatsApp permanece.
- Ao cancelar teste pendente, encerra apenas o socket de teste sem logout, preservando chaves e fila; pode exigir reconexão explícita. No shutdown preserva auto_connect para o próximo boot.

## Persistência e segurança

Sem migração de schema. Usa `instance_activity` append-only com ações `guard.*`, atorSistema ou admin autenticado, correlação, resultado e metadados seguros. Não registra tokens, payloads reais ou authkeys.

Versão aprovada fica no volume existente, arquivo `wa-guard-protocol.json` modo0600/renameatômico. Somente carrega arquivo regular privado, validado e com baseline igual ao `WA_WEB_VERSION` explícito do ambiente. Alterar a baseline invalida o cache e permite ação operacional deliberada. Não restaurar authkeys antigos como rollback.

Flags: `WA_GUARD_ENABLED=true` e `WA_GUARD_AUTO_RECOVER=true`; modo automático exige DATA_DIR e WA_WEB_VERSION explícito. `WA_GUARD_ENABLED=true` sem auto monitora/alerta sem intervir. Controle de pausa na Administração Geral é persistente em auditoria, acessível a todos os admins, com CSRF/sessão. Retirar pausa não supera flag de ambiente desabilitada.

A UI mostra estado e últimos30 eventos. APIs `GET/POST /api/general-admin/guard` exigem admin; POST aceita só boolean `paused`. Não existe endpoint público de reconexão ou token de administração para o monitor externo. O endpoint dedicado GET/api/watchdog/settings usa credencial aleatória própria de256bits, somente leitura, comparação em tempo constante e responde apenas o e-mail configurado; não autoriza outros endpoints nem mudanças.

## Monitor de disponibilidade separado

`Dockerfile.watchdog`/`watchdog/health.mjs` rodam em serviço próprio e volume próprio. Consultam `/api/ready` HTTPS a cada30s, timeout10s, sem redirect. Após3 falhas consecutivas avisam por SMTP; após2 sucessos comunicam recuperação. Deduplicação e backoff10min de falhaSMTP persistem em `availability.json`. O monitor não acessa banco, conversas, tokens, authkeys ou código do app e não reinicia/deploya a aplicação.

Variáveis: `WATCHDOG_TARGET` origemHTTPS do app, `WATCHDOG_ALERT_EMAIL` destinatário, `WATCHDOG_DATA_DIR=/watchdog-data`, `SES_SMTP_USER/PASS` por referênciasRailway. O monitor sincroniza o destinatário cadastrado no painel enquanto o app está disponível, usando WATCHDOG_SETTINGS_TOKEN (referência a WA_WATCHDOG_TOKEN do app); conserva o último destinatário válido no volume para avisar quando o app estiver fora. WATCHDOG_ALERT_EMAIL é fallback inicial. Não publicar as credenciais. Serviço independente protege contra falha do processo principal, mas não cobre toda indisponibilidade do provedor/SMTP; monitor externo a outro provedor e segundo canal continuam recomendáveis.

## Validação e limites

Testes locais cobrem limiar, falso positivo, espera da reconexão normal, evolução503→405, execução única/cooldown após reinício, canário falho, perda de ownership, desativação manual, pausa persistente, restriçãoadmin/CSRF, origem/tamanho da versão, cache privado e fila retida/liberada/cancelada sem logout. Monitor separado tem teste de deduplicação, backoff e recuperação. Tudo usa dados sintéticos. Não induzir queda coletiva real em produção para testar. Autenticação estável não comprova entrega/ACK, compatibilidade de todos os tipos de mídia ou recuperação de qualquer mudança futura do WhatsApp.

Próximas fases: diagnosticar padrões adicionais, segundo canal de alerta, monitor em outro provedor e eventual agente de correção de código em ambiente isolado com revisão/testes. Isso não faz parte da primeira automação nem está habilitado por estes arquivos.

## Estado da instalação em 01/12/2026

Ativa em produção na revisão deda7afee702652d561da5433cd42bd7f5b2656f. App e monitor com deploySUCCESS; card/heartbeat/pausa auditada e sincronização do destinatário conferidos. Alertas seguem o cadastro da Administração Geral. A primeira ocorrência real da recuperação automática ainda deve ser acompanhada; não foi induzida queda em produção para ensaio. Detalhes no HISTORICO.md.
