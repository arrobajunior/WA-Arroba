# Imagem privada de HOMOLOG e atestação

Workflow .github/workflows/homolog-image.yml na branch infra/imagem-homolog. A fonte é fixa na revisão HOMOLOG 5be21940f6eb833dfd02e6f4d7ad4633b607f9e0; o workflow consulta a CI47169114945, exige attempt1, revisão/branch/repo/blob exatos e todas as etapas concluídas sem skips. Constrói Dockerfile.homolog em checkout separado sem credenciais persistidas, publica somente ghcr.io/arrobajunior/wa-arroba-homolog-proof e usa tags por execução, sem latest.

A imagem é privada por padrão e a política recusa pacote existente público. Após publicar, confere novamente a visibilidade privada. A credencial de publicação é temporária do próprio job; não é a chave do usuário guardada no WA-Reparo. O workflow não recebe variáveis do app, banco, WhatsApp ou Railway.

O digest produzido é assinado por actions/attest@v4 (SHA fixado), com identidade OIDC do GitHub. Predicate customizado homolog-bootstrap/v1 contém fonte real, CI de origem e identidade do builder. O workflow deve verificar a assinatura, subject, tipo, identidade e SHA/ref do builder pelo gh attestation verify; só depois aplica a política adicional de JSON. Arquivos de evidência têm retenção de 7 dias. A verificação de JSON isolada NÃO verifica assinatura.

Esta é uma imagem real de infraestrutura de HOMOLOG, com production_eligible=false. Não é um candidato restrito baseado na produção e não pode ser aprovado/promovido. O núcleo de release Ed25519 continua fechado: é preciso adapter independente que valide a atestação GitHub e a política de candidato, além do recibo assinado do WhatsApp, antes de compor o release final. Não mudar o validador para aceitar booleans ou JSON cru.

Não há deploy automático nesta fase. Para a Railway baixar futuramente uma imagem GHCR privada será necessário acesso de leitura ao pacote, separado do token de escrita do CI e do executor. Nunca tornar a imagem pública como atalho e nunca colocar credenciais em Dockerfile, build-args, docs ou chat. Serviços atuais, banco, volumes, sessões e AUTOMATION_ENABLED=false são preservados.

Fontes oficiais: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry ; https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations ; https://cli.github.com/manual/gh_attestation_verify .


### 03/12/2026 — Imagem publicada/assinada; verificação final interrompida

Builder41f88e1, run47173905664/job144494415482: build/push e assinatura concluídos. OCI digest sha256:7695445e23bb1a4da6446e4f66f0c35e93839ef71c57cbce4805747c898a92cf, fonte5be21940, atestação75947212. gh attestation verify avançou até a política adicional, que interrompeu com IMAGE_PACKAGE_MUST_BE_PRIVATE. Run terminou FAILURE; não declarar privado/validação completa antes de conferir os metadados reais. Nenhum deploy ou alteração de visibilidade ocorreu.

Adicionada verificação independente em outro job, sem packages:write ou id-token:write, que reutiliza EXATAMENTE o digest já publicado e confere certificado/revisão/ref do builder original, além de reconstruir os metadados esperados com constantes confiáveis. O predicate baixado não escolhe sua própria origem. Diagnóstico limitado a nome/tipo/visibilidade do pacote; não imprime credenciais. Nove testes locais aprovados. Novo run ainda precisa ser conferido. A imagem segue inelegível para produção e o run de build com falha é preservado no histórico.
