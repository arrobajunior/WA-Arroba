# Estado atual e retomada — 03/12/2026

Este índice na branch main indica onde está o trabalho atual. Os documentos antigos nesta branch são históricos e não descrevem sozinhos a produção vigente. Não faça deploy de main por supor que ela contém as últimas correções.

| Assunto | Fonte atual |
| --- | --- |
| Continuidade completa da automação | [preparacao/executor-ia — CONTINUIDADE](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/executor-ia/documentacao/CONTINUIDADE.md) |
| Histórico e evidências | [preparacao/executor-ia — HISTORICO](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/executor-ia/documentacao/HISTORICO.md) |
| Próximos passos e limites de publicação | [PUBLICACAO-IMUTAVEL](https://github.com/arrobajunior/WA-Arroba/blob/preparacao/executor-ia/documentacao/PUBLICACAO-IMUTAVEL.md) |
| Preparação do painel HOMOLOG | [homolog/central-ia](https://github.com/arrobajunior/WA-Arroba/tree/homolog/central-ia) |
| Código vigente de produção | [preparacao/postgresql](https://github.com/arrobajunior/WA-Arroba/tree/preparacao/postgresql), revisão executada 971135dff273060dbaab8124231a782b25a50c44; reconferir na Railway |

## O que já foi confirmado
- PostgreSQL está em uso na produção. A referência antiga a SQLite nestes documentos corresponde ao histórico anterior à migração.
- HOMOLOG separado, com sessões exclusivas de teste, painel autenticado e ponta WhatsApp independente.
- Entrega e resposta reais entre contas exclusivas confirmadas no ensaio b37cdb074918ef3275fbd586, log de segurança 118; ACK device/3.
- Código de contrato OCI, verificador independente e núcleo de publicação com aprovação Master preparado/testado. Código não equivale a ativação.
- Produção, volumes, banco e sessões foram preservados. A automação completa ainda não está pronta: AUTOMATION_ENABLED=false no WA-Reparo.
- Nenhum serviço foi atualizado na etapa de contrato OCI; mudanças de main neste commit são apenas documentação.

## Próximo passo concreto
Concluir registro de imagem e atestação independente, assinatura dos recibos WhatsApp, adapters de leitura e broker image-only separado, ligação autenticada da decisão Master e retorno monitorado. As pendências e os critérios estão no guia PUBLICACAO-IMUTAVEL da branch de preparação. Não usar relatórios HMAC do aplicativo como prova final nem promover branches inteiras. Verificar a revisão e o digest efetivamente executados, não apenas o pino da configuração.

## Como pedir a outra IA para continuar
“Abra arrobajunior/WA-Arroba. Leia AGENTS.md e documentacao/ESTADO-ATUAL.md na main; depois abra a branch preparacao/executor-ia e leia documentacao/CONTINUIDADE.md, HISTORICO.md, ROADMAP.md e PUBLICACAO-IMUTAVEL.md. Confira commits, CI e deploys atuais na Railway antes de operar. Continue apenas as etapas de HOMOLOG/preparação; produção exige a aprovação concreta do Master. Preserve volumes, sessões e segredos.”
