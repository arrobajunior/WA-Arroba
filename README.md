# WhatsApp API

Gateway WhatsApp com comandos compatíveis com a interface UltraMsg, painel USER/ADMIN/Master e retransmissão temporária de mídias. O sistema cliente é responsável pelo arquivamento definitivo dos arquivos.

- ADMINs veem e gerenciam todas as instâncias. USERs só acessam suas próprias instâncias.
- O Admin Master original não pode ser excluído, bloqueado ou rebaixado; só o próprio Master edita sua conta.
- Texto, imagem, áudio, voz, vídeo, documento, figurinha, localização, contato/vCard e reações.
- Fila por prioridade, IDs numéricos, consulta e ACK, webhooks e configuração nos caminhos UltraMsg.
- Arquivos novos passam por memória temporária; não são gravados em S3 ou SQLite.
- Credenciais de conexão persistem criptografadas para permitir reconexão.

Veja [comandos, diferenças e limites](COMPATIBILITY.md) e [implantação/configuração](DEPLOYMENT.md). Não há declaração de paridade integral com o serviço proprietário; screenshot não está disponível e o cache de histórico/contatos é limitado à sessão sincronizada.

## Desenvolvimento

Node >=24.15, FFmpeg e as dependências de package-lock.json. Execute `npm ci --ignore-scripts` e `npm test`. Para rodar, configure ADMIN_EMAIL, ADMIN_PASSWORD (primeira execução) e PUBLIC_URL no acesso externo, depois `npm start`.

Não é uma integração oficial da Meta. Pareamento e entrega com número real e homologação do cliente precisam de validação operacional.


### 03/12/2026 — Relógio do manifesto e preparação entre contas

A CI bootstrap da revisão 5865ee0 falhou em MANIFEST_INVALID: duas leituras sucessivas do relógio podiam produzir validade superior a uma hora por 1 ms. O manifesto agora captura um único instante; a restrição de validade foi preservada. Teste de regressão com relógio incremental passou (12 testes da suíte; a execução ampla anterior passou 45 testes). Nova CI deve ser conferida antes de deploy. A instância HOMOLOG ee1a4603 foi criada para o segundo número exclusivo (final 7700), ainda aguardando QR. Nenhum envio entre contas ou deploy novo realizado nesta etapa; produção intacta e executor automático desligado. O núcleo independente evidence-verifier está preparado somente em preparacao/executor-ia; integração, assinaturas operacionais e publicação OCI continuam pendentes.


### 03/12/2026 — Orçamento do sandbox e segundo pareamento

O painel confirmou ee1a4603 conectado ao número exclusivo final 7700, preservando 6abb881f e a ponta privada final 9612. CI PostgreSQL 47162716054 e bootstrap 47162702970 passaram. O sandbox 47162703091 terminou com um processo de teste morto por SIGKILL (transport-ownership), sem falha de asserção; pressão de memória é hipótese, não causa comprovada. O runner passa a executar um arquivo por vez, mantendo limites de memória/CPU/tempo, isolamento e todas as verificações; a nova CI deverá confirmar o resultado. Configuração cruzada e fontes estão preparadas no patch HOMOLOG 0fc66c60-8467-43f3-81bf-6975fd626b53; nenhum deploy foi aplicado ainda. Produção permanece online e intocada.
