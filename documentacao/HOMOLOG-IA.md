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
