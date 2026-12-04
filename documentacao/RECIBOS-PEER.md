
## Validação final dos recibos — 04/12/2026

Revisão236479ed7014197caf1b8bd81c98901acdc36804, branch preparacao/recibos-peer:102 testes locais aprovados/zero falhas/skips. CI47350553305/job145101688383 SUCCESS:67 testes remotos, builds peer/painel, recusa de ativação implícita, boot sem rede/raiz somente leitura/UID1000, sessão exclusiva, chave sintética0600, metadados públicos e recibo nulo sem eventos passaram; nenhuma etapa pulada. Prova: https://github.com/arrobajunior/WA-Arroba/actions/runs/47350553305 .

Código para revisão em PR5: https://github.com/arrobajunior/WA-Arroba/pull/5 . Não houve deploy, variável, chave real, mensagem ou alteração de sessão em HOMOLOG/produção. PEER_RECEIPTS_ENABLED continua não ativado nos serviços reais por esta etapa. O novo recibo só atesta eventos do peer e não habilita release. Próximo concreto: composição confiável para fixar chave/contexto e coletar o recibo no painel; depois preparar implantação específica em HOMOLOG e novo ensaio dentro do orçamento. Nenhuma necessidade de novo token do usuário nesta preparação.

# Recibos assinados da ponta independente — preparação em 04/12/2026

## Escopo

Branch `preparacao/recibos-peer`. Esta etapa prepara assinatura de eventos próprios do peer, sem deploy ou ativação. O ensaio real de 03/12 permanece no histórico; não é assinado retroativamente.

O recibo Ed25519 contém somente o desafio recebido, o ID da resposta enviada, ACK de entrega dessa resposta e os horários observados. Não contém números, mensagens, chave privada, revisão da aplicação, imagem, deploy, ACK observado pelo aplicativo ou afirmação de processamento no banco do app. Identidades são pseudônimos HMAC derivados da chave exclusiva do peer, sem publicar o material usado na derivação.

O contrato é `kind=whatsapp_peer_observation`, `schema=1`, `scope=peer_events_only`, `release_eligible=false`. Uma observação assinada não é a atestação completa `whatsapp_delivery` esperada pelo verificador de release existente. O teste de integração confirma que esse verificador recusa o novo recibo mesmo quando a assinatura é válida e todas as demais evidências do release estão presentes.

## Fluxo preparado

- A ponta arma um nonce exclusivo e continua aceitando apenas o remetente configurado e o desafio exato, pelo transporte real.
- A assinatura exige modo entre contas, desafio recebido e resposta enviada, IDs distintos, ACK entre 3 e 5 da resposta exata e conversa correspondente ao destino. ACK sem conversa, de outra conversa ou de outro ID não autoriza assinatura. O contador legado pode continuar mostrando ACK parcial sem gerar recibo.
- Horários devem seguir a ordem dos eventos. O recibo só é criado dentro da janela ativa; cancelamento, expiração ou reinício sem eventos novos não geram assinatura retroativa.
- O recibo fica em memória e é clonado ao retornar. Reinício perde o recibo pendente; não reenviar automaticamente. A chave permanece no volume exclusivo.
- `probe-receipt` e `receipt-status` são consultas autenticadas pela ponte existente, com nonce, prazo, corpo exatamente `{}` e sem cookie/origin. Não existe rota para submeter dados à assinatura. A ponte HMAC autentica transporte, não substitui a assinatura independente.

## Chave e ativação

`PEER_RECEIPTS_ENABLED` começa ausente/desligado. `true` só é aceito no contexto do serviço peer em HOMOLOG, com contas distintas. O runtime cria/lê `/app/data/peer-observation.ed25519.pem` apenas quando habilitado; a pasta deve pertencer ao usuário do processo e ter acesso exclusivo. Arquivo 0600, proprietário correto, único hardlink, sem symlink, com fsync; arquivo inválido ou aberto não é sobrescrito nem regenerado silenciosamente. Não há botão de reset da chave.

O módulo de armazenamento de chave entra somente em `Dockerfile.peer`. As imagens PostgreSQL/HOMOLOG recebem apenas o contrato/validador público necessário ao cliente da ponte; não recebem a chave nem o módulo que a cria. Nenhum segredo de produção foi copiado.

`receipt-status` retorna apenas algoritmo, chave pública e fingerprint SHA-256. **A chave recebida pela ponte não pode virar âncora de confiança automaticamente.** `verifyPeerObservation` exige chave pública e fingerprint fixadas por uma composição independente, além de desafio, mensagem e revisão do peer esperados. Chave diferente, ausência do pin, assinatura alterada, replay em outro desafio, atraso ou afirmação extra de release são recusados.

## Validação desta preparação

- 101 testes locais aprovados, zero falhas/skips: automação, provas, publicação, assinatura, armazenamento da chave, ponte, desafio, controle HTTP e runtime.
- A primeira rodada ampla revelou uma dependência ausente na receita PostgreSQL; a receita passou a incluir o contrato público e a suíte completa foi executada novamente com sucesso.
- Workflow peer-readiness estendido à branch nova. Prepara builds peer/painel e ensaio Docker sem rede, raiz somente leitura, usuário 1000 e volume temporário. A opção de assinatura usa somente números e chaves sintéticos nesse ensaio; não conecta WhatsApp e não faz deploy.
- CI/Docker remoto da revisão nova ainda em conferência. Nenhuma chave real foi criada, nenhuma variável foi alterada e nenhum teste WhatsApp real foi enviado nesta preparação.

## Próximos passos

1. Conferir o CI e as imagens isoladas da revisão exata.
2. Preparar a composição independente que fixa a chave pública por canal confiável e lê revisão/digest/deploy reais; não usar campos enviados pelo app como prova.
3. Integrar o coletor autenticado ao painel sem transformar observação de eventos em aprovação de release. A comprovação de processamento pelo app continua separada.
4. Só então preparar implantação específica em HOMOLOG, preservando sessão/volume e conferindo revisão efetiva. Habilitar a assinatura no peer e usar novo ensaio dentro do orçamento; não assinar o teste antigo.
5. Compor a evidência final para candidato sobre a base de produção, assinaturas independentes de build/WhatsApp, broker separado e decisão Master da imagem exata. A automação completa continua desligada.

### 04/12/2026 — Regressões de prazo e conversa reforçadas

Assinatura agora exige JID direto também no ACK, recusando grupo mesmo quando remoteJidAlt aponta ao telefone esperado. A janela do nonce usa uma única leitura de relógio; teste incremental confirma exatamente90s, evitando1ms excedente entre chamadas.20 testes direcionados de recibos/probe/chave/verificador passaram após o reforço (além dos101 da rodada ampla anterior). Workflow inclui mudanças de evidência/receitas entre seus gatilhos. Nova CI deve conferir a revisão final; execução anterior eventualmente cancelada não equivale a falha funcional nem a sucesso dessa revisão. Sem deploy ou assinatura real.

### 04/12/2026 — Inicializador passa a opção explícita ao processo isolado

CI47349704000 passou66 testes e ambos os builds, mas o ensaio Docker falhou porque PEER_RECEIPTS_ENABLED não estava na allowlist do inicializador. O runtime filho manteve assinatura desligada; o teste detectou ausência da chave sintética (ENOENT), sem envolver WhatsApp ou dados reais. Corrigida somente passagem da opção explícita; nenhuma credencial adicional entra na allowlist. O ensaio Docker deve confirmar a criação0600/publicInfo e recibo nulo sem eventos antes de considerar esta etapa aprovada. Execuções com falha preservadas.

### 04/12/2026 — Identidade PN contraditória recusada

Recebimento e ACK agora só usam remoteJidAlt/senderPn para resolver LID. Um JID de telefone diferente não pode ser substituído por um campo alternativo com o telefone esperado. Casos de grupo e PN contraditório foram incluídos nas regressões, preservando suporte ao LID e ao ID exato da resposta.20 testes direcionados passaram; a próxima CI deve validar a revisão final com boot corrigido. Sem deploy ou teste real.
