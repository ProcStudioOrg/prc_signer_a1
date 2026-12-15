# Tela de verificação mostra a confiança da cadeia — prc_signer_a1

## Pedido e origem

Pedido direto do Bruno (dono) em 15/12/2026, no grupo Conselho: "A1/Signer -> Pode seguir com o fixes".
Sem card: é prompt direto do usuário (regra RATIONAL do `CLAUDE.md`).

O bug: em 14/10/2026 um PDF fictício assinado com certificado **autoassinado** apareceu na tela de
verificação (signer.procstudio.com.br, aba Verificar) como **"Assinatura válida"** e **"Certificado ✓ válido"**,
embora o `/verify/pdf` devolvesse `certificateType: OTHER`, `chainStatus: untrusted`, `chainReason: self_signed`
e revogação `NOT_CHECKED`. Isso bloqueia o marketing do Signer: a página não pode sugerir validade ICP-Brasil
para um certificado em que ninguém confia.

## Causa

A API já separa os eixos (PRC-1015): `integrityValid` (documento não alterado), `certificateValid` (só o prazo
do certificado), `chainStatus`/`chainReason` (confiança na cadeia ICP-Brasil) e `valid` = integridade E prazo
E não revogado, **sem olhar a cadeia**. O frontend (`frontend/src/App.svelte`) montava o título só com `valid`
e a linha "Certificado" só com `certificateValid`, e ignorava `chainStatus`.

## Decisões

- **A API não muda.** `valid`, `certificateValid` e `chainStatus` mantêm o significado (regra 6 e bloqueador do
  `agents/Reviewer_Agent.md`; o Rails do ProcStudio grava e decide em cima disso). A correção é só na tela,
  que passa a combinar os eixos que já recebia.
- **Título** (regra em `frontend/src/lib/verification.js`, `verifySummary`):
  - `valid: false` (ou nenhuma assinatura) → "Assinatura inválida" (vermelho, como antes).
  - `valid: true` e alguma assinatura `untrusted` → "Assinatura íntegra, certificado não confiável" (alerta âmbar).
  - `valid: true` e alguma assinatura `unverified`/sem `chainStatus` → "Assinatura íntegra, cadeia não conferida" (alerta).
  - `valid: true` e todas `verified` → "Assinatura válida" (verde).
  Num documento com várias assinaturas, uma única não confiável rebaixa o título.
- **Por assinatura**, linha nova "Cadeia do certificado":
  `verified` → "✓ ICP-Brasil verificada"; `untrusted` + `self_signed` → "✗ Autoassinado";
  `untrusted` com outro motivo → "✗ Cadeia não confiável"; `unverified` ou ausente → "Não conferida".
- A antiga linha "Certificado ✓ válido" virou **"Validade do certificado"**: "✓ no prazo" / "✗ fora do prazo",
  porque `certificateValid` é só data e era lido como "certificado válido".
- **Revogação**: `NOT_CHECKED` continua "não verificada", agora em cinza;
  `UNKNOWN` e `ERROR` ganham texto em português em vez do nome cru do enum.
- Visual: mesmo card e grade; só entrou o tom de alerta (`--warn-*` em `app.css`, nos dois temas, contraste
  AA medido: 6,95:1 no claro e 9,35:1 no escuro), com ícone "!" no lugar do ✓.
- Ícone do cabeçalho: a revisão do PR #7 apontou o glifo branco sobre `--ok/--warn/--err-text` no tema
  escuro abaixo de 3:1 (já acontecia em `master` com ok/err). O glifo passou a usar o token `--on-status`
  (branco no claro, `#0b1022` no escuro): 6,7 a 8,2:1 no claro e 9,5 a 13,3:1 no escuro.

## Consequência a saber (decisão pendente do Bruno)

O gov.br não tem raiz embarcada, então toda assinatura gov.br sai `untrusted/untrusted_root` e passa a aparecer
como "✗ Cadeia não confiável" com o título "Assinatura íntegra, certificado não confiável". É o que a API diz e
é o comportamento conservador pedido (não sugerir validade sem cadeia). A detecção `GOV_BR` é por texto do DN,
falsificável, então a tela não abre exceção para ela. Se o Bruno quiser gov.br como confiável, o caminho é
embarcar a raiz gov.br no backend (mudança de truststore, com teste), não relaxar a tela.

## Testes

- `frontend/verification.test.mjs` (entra no `npm test`): caso autoassinado com o payload de 14/10, ICP
  verificada, raiz não confiável, documento misto, cadeia não conferida/ausente, documento inválido, prazo e
  revogação.
- `PadesVerifyChainTest.autoassinadoEIntegroNoPrazoMasComCadeiaNaoConfiavel`: assina um PDF com o PKCS#12
  autoassinado descartável de `SigningFixtures` e fixa o contrato de que a tela depende (`valid` e
  `certificateValid` true, `untrusted/self_signed`, `OTHER`, `NOT_CHECKED`). Sem rede: o certificado não tem OCSP.

## Versão e deploy

v1.4.1 (`VERSION`, changelog no README; o rodapé lê `VERSION`). O deploy é o CodeBuild → ECR → ECS disparado
pelo push em `master`; o merge é o deploy. Nenhum deploy manual.
