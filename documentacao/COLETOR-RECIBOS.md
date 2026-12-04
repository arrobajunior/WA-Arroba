# Coleta e validação de recibos no painel — 04/12/2026

## Preparação

Branch `preparacao/coletor-recibos`, derivada da preparação dos recibos. Não aplica deploy por push. Produção e volumes/sessões atuais são preservados. O coletor não habilita o verificador de release nem o publicador.

## O que o painel passa a fazer

O ensaio entre contas consulta o recibo assinado pela ponta depois que os IDs e os ACKs de envio/resposta foram correlacionados pelo servidor. A chave é fixada na configuração de HOMOLOG; o coletor não consulta `receipt-status` para escolher a própria chave de confiança.

- Valida Ed25519, fingerprint configurada, revisão esperada do peer, nonce, IDs reais do desafio/resposta e horários exatos do ensaio.
- Recibo ausente, inválido, indisponível, vencido ou de outra revisão não é mostrado como assinatura confirmada.
- O recibo completo e o contexto ficam no histórico privado existente. A consulta do painel retorna apenas um resumo, sem envelope, IDs internos de mensagens ou chave pública.
- A conclusão e sua auditoria são gravadas na mesma transação. A assinatura continua pendente na interface até o commit; falha de auditoria impede um resultado confirmado.
- Após reinício, a assinatura é verificada de novo a partir do registro, usando o pin atual. Validade máxima de 15 minutos a partir do início; mudança da chave/revisão ou ausência da evidência invalida o resumo. Não reenvia mensagens para tentar obter sucesso.
- A consulta HTTP é administrativa e somente GET, sem parâmetros de chave/recibo. Navegador não pode fornecer evidência ou selecionar a âncora de confiança.

A interface separa entrega de mensagens e assinatura do recibo. O contrato permanece `peer_events_only/release_eligible=false`: não atesta digest, implantação ou processamento do aplicativo e não libera produção.

## Como fixar a chave sem confiar na ponte compartilhada

1. Implantar somente a revisão testada no peer de HOMOLOG, com `PEER_RECEIPTS_ENABLED=true`. O arquivo da chave fica no volume exclusivo; não transportar sua chave privada.
2. Conferir SUCCESS e revisão efetivamente executada na Railway. Ler apenas o evento `peer.signing_public_info` nos logs desse deployment e serviço exatos. O evento contém algoritmo, fingerprint, chave pública e revisão; não contém chave privada/número/conversas.
3. Validar o formato Ed25519 e recomputar a fingerprint da chave pública. Exigir revisão do evento igual à revisão real/testada; recusar metadados conflitantes. Um evento de deploy falhado, logs de outro serviço ou a chave devolvida pela ponte não servem como âncora.
4. Cadastrar no WA-Homolog, atomicamente, os três campos públicos abaixo e implantar o painel testado. Não existe botão para aceitar chave recebida do aplicativo.

| Serviço | Campo | Conteúdo |
| --- | --- | --- |
| WA-Probe-Peer / HOMOLOG | `PEER_RECEIPTS_ENABLED` | `true`, somente após autorização da implantação |
| WA-Homolog / HOMOLOG | `HOMOLOG_PEER_PUBLIC_KEY_BASE64` | Chave pública PEM em base64, conferida via Railway |
| WA-Homolog / HOMOLOG | `HOMOLOG_PEER_KEY_ID` | SHA-256 do SPKI/DER da chave pública |
| WA-Homolog / HOMOLOG | `HOMOLOG_PEER_EXPECTED_REVISION` | Revisão real/testada do peer |
| WA-Homolog / HOMOLOG | `HOMOLOG_CI_BRANCH` | `preparacao/coletor-recibos`, origem fixa dos testes desta etapa |

Configuração parcial, fingerprint incorreta, chave não pública/Ed25519, falta do modo entre contas ou ambiente fora do HOMOLOG são recusados antes de inicializar o app. Nenhum token novo é necessário. Os campos da chave são públicos; a chave privada nunca entra no app ou no executor.

## Implantação e ensaio a preparar após CI

Conferir inventário e mudanças pendentes antes de aplicar. Primeiro peer, chave pública conferida no deployment e depois painel com o pin; não aplicar mudanças de outros serviços. Preservar os volumes existentes e todas as credenciais/sessões. Usar branch de snapshot apontando à revisão de código testada para evitar que mudanças documentais posteriores mudem a cabeça usada pela Railway; conferir a revisão executada mesmo assim. Esse procedimento não substitui o futuro deploy OCI por digest de produção.

O deploy dos serviços reais de HOMOLOG exige confirmação específica antes de `accept-deploy`. Preparar código, testes e patch revisável primeiro. Não publicar em produção. Se a implantação falhar, preservar dados e revisar/reverter somente o serviço afetado; não apagar chave, sessão ou mensagens.

Após ambos saudáveis e pin confirmado, executar um novo ensaio autorizado nos dois números exclusivos, dentro do limite existente. Conferir entrega/ACKs, assinatura persistida, fingerprint e resultado após recarregar. Não assinar o teste de 03/12 retroativamente nem reenviar mensagens de entrega incerta.

## Verificação da preparação

53 testes direcionados iniciais passaram. Rodada ampla inicial: 244 aprovados, zero falhas, um ensaio TCP/Docker opcional ignorado localmente (será executado separadamente no CI). Regressões finais de auditoria/contexto e UI em DOM sintético cobrem confirmação, chave diferente/desabilitada, expiração, escopo de release e escape HTML. CI novo inclui peer e PostgreSQL com builds e teste real descartável de TLS/permissões/restauração; resultados ainda em conferência. Nenhum deploy real ou variável alterado nesta preparação.
