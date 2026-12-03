# Verificador independente — preparação

O núcleo está em `automation/evidence-verifier.mjs`, fora das imagens atuais do app/peer. Não está operacional nem habilita aprovação.

O pedido aceita somente IDs da proposta, desafio, SHA candidato/base e digest OCI. Adaptadores confiáveis de leitura devem buscar GitHub, plataforma, artefato e recibo; o navegador/IA não pode fornecer resultados como prova. Build e peer exigem assinaturas Ed25519 com chaves públicas diferentes e protegidas fora do candidato/app. A prova deve vincular conta remetente e receptora distintas, nonce/IDs, recibos de dispositivo, revisão, deployment e imagem realmente construída e implantada. O candidato só pode alterar os arquivos permitidos e deve partir da produção vigente. Revalidação da baseline ocorre após as leituras; manifesto expira em15min e inclui hashes das assinaturas.

Faltam produtores reais assinados e suas chaves, registro/atestação do build OCI, adaptadores, isolamento operacional e broker de publicação. O helper legado `manifestBinding` não fornece imagem construída: seu hash de source/git_commit é explicitamente recusado pelo novo núcleo. Não conectar os rascunhos antigos à produção.

O teste atual em HOMOLOG fornece observação útil, porém usa ponteHMAC compartilhada com o app e não é a assinatura independente exigida. O modo anterior de mesma conta tampouco comprova entrega entre contas. A integração deve permanecer fechada até completar toda a cadeia, sem endpoint que receba um simples `passed=true`.
