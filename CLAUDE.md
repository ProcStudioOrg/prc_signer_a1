# prc_signer_a1 — Instruções do Projeto

<!-- MANDATORY-BLOCK:START (same text in every repository; reading it is mandatory) -->
## RATIONAL -> THE WORK COMES LINEAR, AGENTS or STRAIGHT PROMPTS FROM USER
< HARD GATE : IMPORTANT >

Work will come from LINEAR or AGENTS, or cards or directly from user prompts. This will be the rational of the work. If it's directly from user, no need to create new cards or issues. This is straight prompt from user. What you will need to do only is follow the git rules and additionaly ALWAYS save the rational at ./agents/rationals this will help during review and other users to understand the rules of the business, this will include the first prompts in witch the rational will be clear and the decisions made along with the original session. This will be the guidelines for code review follow the business rules prompted directly by the user.

< /HARD GATE >

## FFD, MF and SSH
Reading this section is mandatory.

**FFD - Full Fucker Dashboard**: the system that manages all the others. It is where ProcStudio is connected to the important business metrics, where Google and YouTube are connected, where the content is created. Practically everything that is needed lives here. Every computer (macmini, macbook, debian, debian2) needs practically unlimited access to the FFD. It lives on a home NAS server.

**MF - MasterFucker**: the user's personal clone, which manages Google, email, passwords, tokens and API keys. Anything you need in order to execute, you can ask it and it can answer. Need a Google login? It solves it. Need a specific screenshot? Need a search? It holds the SERPAI and Perplexity keys.

**SSH**: every machine needs access to every other one, to share resources. The macMini disk is full? Move it to debian2. debian2 is out of memory? Move it to debian. ProcStudio needs CI? Move it to debian. There are also h1 and h2 (see MasterFucker), which are our servers: H1 is the one that runs the code review, for example.

## Mandatory reading
- `CLAUDE-GIT.md` -> git rules, the same in every repository.
- `CLAUDE-LINEAR-ISSUES.md` -> Linear cards, the same in every repository.
- `agents/Reviewer_Agent.md` -> what the code review of this repository checks.
- `agents/Merger_Agent.md` -> how a reviewed PR gets merged.
<!-- MANDATORY-BLOCK:END -->

## Tarefas no terminal (piloto)

Leia [CLAUDE-TAREFAS.md](CLAUDE-TAREFAS.md) para usar `./agents/backlog` e consultar o histórico PRC. O Linear continua oficial até o corte coordenado; não execute as duas filas em paralelo.

## Repo facts
- Repository: `ProcStudioOrg/prc_signer_a1`
- Base branch (`<base>`): `master`
- Promotion branch (`<promotion>`): none
- Linear team: `PRC`
- Stack: Java (pom targets 1.8, image runs Corretto 11), Spring Boot 2.7, BouncyCastle 1.70, PDFBox 2.0, Maven; frontend Svelte 5 + Vite; AWS CodeBuild -> ECR -> ECS.
- Install: `mvn -q -DskipTests package && (cd frontend && npm ci)`
- Validation:
    - mvn test
    - cd frontend && npm test && npm run build
- Deploy: AWS CodeBuild builds with `-DskipTests`: no test gates the deploy. This review is the gate.
- Merger deploys: no
- Rationales: `agents/rationals/` (one file per piece of work: `<YYYY-MM-DD>-<slug>.md`)

Assinador de documentos com certificado A1. Backend Java/Spring (`src/`),
frontend Svelte 5 + Vite (`frontend/`). Full design guide em `.impeccable.md`.

## Design Context

### Users
Advogados e equipe jurídica que já usam certificados A1 mas têm dificuldade com
ferramentas online. A página é uma single/landing page de marketing de utilidade:
entrega valor (assinar PDF) e apresenta o ProcStudio. Precisa ser responsiva no
celular. Após assinar, mostrar CTA "Conheça o sistema ProcStudio e deixe suas
configurações salvas".

### Brand Personality
Confiável e profissional. Três palavras: confiável, profissional, simples.
Sóbrio, institucional, credibilidade jurídica. Reduzir ansiedade de não-técnicos.

### Aesthetic Direction
Sistema ProcStudio (tokens em `frontend/src/app.css`): navy `#0f1a3e`, azul de
marca `#0088FF`, escala de cinzas, fonte system stack. Card central com borda-topo
azul. Light + dark mode via `prefers-color-scheme`. Favicon oficial em
`ProcStudio-Docker/customer-frontend/public/favicon.ico`. Anti-referência:
ferramenta técnica crua/genérica de TI.

### Design Principles
1. Confiança acima de tudo — é assinatura jurídica; estados de sucesso/erro claros.
2. Simplicidade para não-técnicos — fluxo óbvio, português claro, sem jargão.
3. Mobile-first responsivo.
4. Light + dark mode via tokens CSS semânticos (nunca cores hardcoded).
5. Converter visitantes — CTA pós-assinatura para o sistema ProcStudio.

### Accessibility
WCAG AA para contraste nos dois temas. Respeitar `prefers-reduced-motion`. Sem
requisito de navegação por teclado (decisão de produto). Labels em todos os inputs.
