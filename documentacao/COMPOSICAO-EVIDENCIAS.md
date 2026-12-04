# Composição independente de entrega e processamento

## Estado

Preparação na branch `preparacao/atestacao-app`, derivada da PR6. Não ativada em serviço, não abre endpoint HTTP e não configura publicador.113 testes locais aprovados/zero falhas/skips; CI remoto [47411447163](https://github.com/arrobajunior/WA-Arroba/actions/runs/47411447163), job145315723426 SUCCESS:113 aprovados, zero falhas/skips na revisão7e2c8321ae239b8a490d607c43b37c636acc6fd7; [PR #7](https://github.com/arrobajunior/WA-Arroba/pull/7). Não houve deploy, variável ou novo envio WhatsApp nesta etapa.

## Componentes

- `automation/app-observation.mjs`: lê somente o nonce solicitado, na instância e nos dois números fixados por configuração da composição confiável. Exige contexto exato do serviço HOMOLOG, usa transação REPEATABLE READ READ ONLY, consultas parametrizadas e limites pequenos. Confere uma única conclusão de auditoria, ciclo requested/success completo, revisão, nonce e tempos, envio real com ACK device/read/played e recebimento real de mesma resposta/ID. Não seleciona usuários, sessões, wa_keys, tokens, senhas, payloads ou mídias. O conteúdo fixo do desafio/resposta é conferido internamente e não devolvido; a projeção não contém telefone ou conversa.
- `automation/delivery-verifier.mjs`: verifica Ed25519 com pin externo, chave/revisão da ponta, mesmos IDs/nonce/horários e registros do app. A plataforma precisa retornar a implantação corrente SUCCESS da aplicação em HOMOLOG, código exato, digest e referência OCI por digest do registro privado conhecido, além do momento de implantação bem-sucedida anterior ao teste. Reconsulta a plataforma e a validade após todos os awaits. Ausência de digest, tag latest, build por GitHub, plataforma alterada, observação antiga ou recibo da ponta sozinho bloqueiam a conferência.
- `automation/evidence-verifier.mjs`: recebe a nova composição por injeção confiável, como alternativa exclusiva ao adaptador legado de recibo completo. Exige a mesma chave pública da ponta; não faz fallback para recibo parcial. O hash da evidência vincula recibo, leitura do banco e implantação. Mantém verificação de build assinado separado, CI/revisão/harness, escopo do candidato, baseline de produção, imagem de rollback e rechecagem das plataformas. Revalida prazos ao fim da consulta lenta. O manifesto existente e os controles de aprovação/publicação continuam iguais.

A ponta continua assinando só `peer_events_only/release_eligible=false`. Ela não passa a afirmar processamento no aplicativo ou digest. São a composição independente e suas fontes separadas que conferem essas informações; a saída do painel nunca é uma fonte de prova. As factories recebem adaptadores confiáveis por código, não dados ou alvos escolhidos pelo navegador/IA.

## Testes

Leitura real de tabelas no PostgreSQL embarcado descartável, transação read-only, ciclo de auditoria incompleto/duplicado, revisão/nonce/conversa/telefone/direção/ACK/conteúdo divergentes, falta de mensagem, falha de banco com erro sanitizado, assinatura falsa, imagem ausente/tag/serviço incorreto, troca de plataforma durante a consulta e expiração durante leitura lenta. Integração completa sintética do leitor+assinatura+plataforma+build assinado com o verificador OCI existente. Também executados os testes do publicador/aprovação: nenhuma prova parcial, simulação ou aprovação vencida autoriza publicação.

As entradas de plataforma e build dos testes são sintéticas e não provam o estado real da Railway ou de um artefato de release. Não houve ensaio WhatsApp novo nesta etapa. O teste real válido anterior continua registrado na PR6; não é renovado nem promovido retroativamente.

## Bloqueios operacionais e próximo passo

Consulta Railway nesta etapa: WA-Homolog segue no deployment `71b7c753-a881-4e85-8881-61de76c1b603` SUCCESS, origem GitHub/snapshot `homolog/snapshot-recibos-82769f6`, SHA `82769f6c1223ea8045e23b5aa22b665cbd27c2d3`, sem mudanças pendentes. Esse build não satisfaz a exigência de fonte OCI por digest; não inventar digest a partir do Git SHA.

1. Preparar proveniência autenticada da imagem de release e o adaptador de plataforma que leia sua referência por digest e momento de implantação bem-sucedida. A atestação existente `homolog_bootstrap/production_eligible=false` permanece limitada a bootstrap; não mudar só o rótulo para promovê-la.
2. Preparar composição em serviço independente, com cliente PostgreSQL exclusivo de HOMOLOG em TLS validado e papel restrito às colunas necessárias, além de leitura da plataforma. Não reutilizar senha administrativa/runtime de escrita, volume de sessões ou chave privada da ponta. O módulo read-only não provisiona essas permissões sozinho.
3. Somente depois de revisão/CI e plano concreto, configurar/implantar exclusivamente HOMOLOG mediante autorização existente ou confirmação específica quando necessária; validar imagem real e executar novo nonce dentro de4/24h. Nenhum teste vencido é revalidado como fresco.
4. Ligar resultado completo ao fluxo existente de aprovação Master e ao publicador, com rechecagem da imagem e baseline antes de publicar. Produção continua bloqueada até essas etapas e aprovação da imagem exata.
