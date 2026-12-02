# Continuidade operacional — WA-Arroba

Atualizado em 02/12/2026 (horários de Brasília). Leia este arquivo, README.md, HISTORICO.md e ROADMAP.md antes de alterar o projeto. O histórico tem registros anteriores; este resumo identifica o estado mais recente e as pendências.

## Objetivo em andamento

Detectar incidentes coletivos de WhatsApp, diagnosticar, preparar correções em HOMOLOG isolado, executar testes, registrar evidências e solicitar ao Admin Master autorização da versão exata antes de publicar em produção. A automação completa ainda NÃO está operacional.

## Estado comprovado

- Produção: app WA-Arroba permanece no SHA `971135dff273060dbaab8124231a782b25a50c44`, deploy `4963ee6a-ce0b-45e4-86be-48dff1d0a116` SUCCESS. Branch `preparacao/postgresql`. Não usar main/Dockerfile legado SQLite para esse serviço.
- HOMOLOG: branch `homolog/central-ia`, Dockerfile.homolog e scripts/start-homolog.mjs. App e banco próprios, PostgreSQL privado com TLS validado, role restrita, volume e chave exclusivos.
- Painel: https://wa-homolog-homolog.up.railway.app/ exige login. Nunca ler ou publicar senhas, cookies ou tokens. Usuário entra pelo formulário seguro.
- Instância exclusiva `6abb881f` conectada por QR; recuperação após reinícios foi confirmada. Número de teste fica somente em HOMOLOG_TEST_PHONES, não publicá-lo aqui. Contador mostrou um registro em02/12, sem inspeção do conteúdo/ACK; ainda não é uma homologação de envio/recebimento por revisão.
- OpenAI: OPEN_AI_KEY cadastrada diretamente pelo usuário em HOMOLOG; diagnóstico real fictício concluído em01/12 às18:13:03. Limites1/hora e4/24h; resumo técnico sem conversas, números ou credenciais. Não repetir teste para contornar orçamento.
- Plano de demonstração `6e9b597064e06edd832428d6`, vinculado ao diagnóstico `54e85a11719ca9e68d8d1cf3`: checklist pendente e aprovação proibida por ser simulação.
- Release-flow registra planos/decisões no ledger existente. Autorização exige Master, manifesto de SHA/digest/base/prazo e evidências completas de testes. Verificador independente e publicador ainda não estão configurados; aprovação real fica bloqueada. Não há endpoint para declarar testes aprovados pelo navegador/IA.

## Trabalho de CI mais recente

Workflow `.github/workflows/postgres-rehearsal.yml` inclui homolog/central-ia e preparacao/postgresql, com Actions oficiais fixadas por SHA e conteúdo somente leitura. Roda testes sintéticos, imagens e ensaio descartável PostgreSQL/TLS/permissões/restauração. Na branch HOMOLOG valida também build e recusa de boot sem contexto isolado. Artefatos contêm somente testes sintéticos; image-ID não é artefato de produção.

O painel consulta a API pública GitHub com repositório/workflow/branch/revisão/tentativa fixados e cache2min. Consulta administrativa tem sessão/Host/CSRF/corpo vazio, sem aceitar URLs ou resultados do navegador. Observação de CI NÃO preenche o manifesto final nem habilita produção.

- SHA inicial `2f3a3c6d16a5b8273792dcd22dee5e26449062cb`, deploy `f461de44-d867-4fd1-8201-8485df0649f7` SUCCESS. CI `46884366381` falhou no BMP porque faltava FFmpeg no runner:63/64testes legados passaram. As imagens de runtime já tinham FFmpeg. Etapas posteriores não executadas.
- Correção `89145d85b1bdbbb303718e4506cfab29f03cd349` instala FFmpeg no CI e distingue etapa não executada de reprovada. Deploy HOMOLOG `ac1ddc11-aa8d-4460-9545-ae71c5c9028f` SUCCESS. CI `46885245807` cancelado por demora na preparação (ver atualização abaixo); execução completa ainda pendente.
- Validação local: suíte PG148aprovados/1Dockeropcional ignorado antes da inclusão do testeHTTP final;6testes do observador/HTTP aprovados,9direcionados incluindo BMP aprovados. UI com PG sintético validada em390/680/1440px, incluindo textos longos/escape e simulação bloqueada. Não confundir isso com o resultado do CI/Docker real.

## Próximos passos concretos

1. Concluir/inspecionar CI46885245807. Corrigir qualquer falha real e só registrar CI aprovado se todas as etapas exigidas passarem. Atualizar este arquivo com o resultado e SHA/deploy correspondentes.
2. Revalidar painel na versão atual e consultar CI pelo botão em Administração Geral → IA e homologação; conferir sessão de teste após deploy. Não reenviar diagnóstico OpenAI já concluído.
3. Implementar executor isolado para propostas de alteração, com escopo de arquivos e recursos restrito, sem segredos ou dados de produção.
4. Integrar evidências reais por revisão: boot em HOMOLOG, envio com ACK e recebimento no número exclusivo. Coletor deve autenticar origem e revisão; não aceitar relato arbitrário da IA como prova.
5. Preparar broker independente de publicação/rollback. Revalidar SHA base ainda vigente, digest, prazo, testes e autorização Master imediatamente antes de agir. Publicar apenas versão aprovada. Credencial de deploy não deve ficar no executor de código nem no app que a IA pode editar.
6. Expor notificação/aprovação no painel de produção somente depois de testes e autorização de deploy dessa integração.
7. Investigar falhas reais de webhook/descriptografia: observabilidade segura por instância existe em HOMOLOG, ainda não promovida a produção. Não apagar wa_keys nem reenviar mensagens com entrega incerta. A correção do logger não resolve a causa das falhas.

## Identificadores de infraestrutura

Projeto Railway `aaa52ca9-db93-4190-8841-62ce4971395c`, conta Primary.

| Recurso | ID |
|---|---|
| Ambiente PRODUCTION | 256c6883-7180-42fc-882b-493fd89691a9 |
| App WA-Arroba produção | 8f52ce78-cb2b-4c56-89f5-2253f7c14e57 |
| PostgreSQL produção | 85c4534e-96a5-4dda-be5a-4fe89c6a15fb |
| Watchdog produção | 2b2f88dc-6898-425e-ae4d-1fed14cc668b |
| Ambiente HOMOLOG | a85be781-cc85-4f7d-91f5-da9d00c7c417 |
| App WA-Homolog | 7648aac8-b2b6-4411-8e15-5bb79b894a2b |
| Banco WA-Homolog-DB | 022ad7d8-cc13-4e2a-888b-92e59f55f1d4 |

Preservar volumes, usuários, instâncias e chaves. HOMOLOG tem allowlist de destinatários e webhooks bloqueados; SMTP/S3 ausentes; guard e auto-recovery desligados; restauração de sessão e diagnóstico habilitados. Não copiar segredos de produção. Certificado TLS de HOMOLOG vence em30/05/2027; planejar rotação antes.

## Referências

- Código: https://github.com/arrobajunior/WA-Arroba/tree/homolog/central-ia
- Detalhes: HOMOLOG-IA.md e POSTGRESQL.md.
- Incidente original: WhatsApp retornou405 em massa com protocolo antigo; guard de produção trata essa classe conhecida com canário, filas suspensas e recuperação gradual. Isso não garante recuperação de qualquer incidente e não concede à IA publicação sem aprovação.

### Limite da preparação do runner — 02/12/2026
CI46885245807 foi cancelado explicitamente após cerca de8min de instalação, com log parado no download da libflite de13,6MB no mirror regionalus-west-2.ec2.archive.ubuntu.com. Cancelamento pedido e confirmado na UI GitHub; não houve falha de WhatsApp/produção associada. Workflow agora usa mirror oficial HTTPSarchive.ubuntu.com quando o runner aponta para o mirror regionalEC2, mantém assinaturas e validação de certificados, limita conexões/retries e a preparação a5min. Reutiliza FFmpeg se presente e cancela CI antigo da mesma branch quando chega nova revisão de código. YAML e bash-n aprovados. Nova execução desta alteração ainda a confirmar. Não afirmar CI completo enquanto isso.

### Fontes temporárias explícitas para CI — 02/12/2026
Deploy36a89e99c6748fc956d212e87a1c48e3b1895c7d confirmado SUCCESS (da0fd0d3-f724-4618-a78d-aa7e70d90d40). CI46886963402 encerrou por timeout de5min na preparação; log ainda mostrava mirror regionalEC2. A substituição condicionada ao arquivo ubuntu.sources não alcançou a configuração efetivamente usada pelo runner; não afirmar que passou a usar mirror oficial nessa tentativa. Corrigido workflow para passar diretamente ao APT uma lista temporária de fontes oficiais HTTPSnoble/main/universe/updates/security, chave de assinaturaUbuntu explícita e diretório vazio de sourcesparts, sem alteração global do runner nem desativação de TLS/assinaturas. Limite5min mantido. YAML/bash-n válidos; aguardando nova execução. Autorização continua bloqueada, produção não alterada.
