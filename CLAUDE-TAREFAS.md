# Tarefas no terminal — piloto

## Estado e fonte dos dados

Este repositório participa do **piloto** do comando `tarefas`. O Linear continua sendo a fila oficial até um corte coordenado. Não execute duas filas em paralelo, não espelhe automaticamente estados e não duplique cards entre os sistemas.

O comando local usa uma única base no NAS, acessada por SSH. Cada máquina e agente consulta a mesma base; não mantenha cópia local gravável dos cards nem use Git ou sincronização de pastas para replicá-los. O piloto não faz sincronização contínua com o Linear: uma alteração posterior no Linear pode não estar refletida na base importada.

## Projeto e leitura

O projeto principal deste repositório é `procstudio`, registrado em `.tarefas-project`. O wrapper fixa essa seleção sem depender do diretório de onde é chamado:

```sh
./agents/backlog board
./agents/backlog task list --json
tarefas --project procstudio task list --json
```

Para agentes, prefira JSON. Leia o estado atual antes de agir e preserve descrição, critérios de QA e histórico. Nenhum comando acima escreve nos cards.

**Histórico PRC:** os cards `PRC-N` importados, inclusive os dos satélites, continuam no projeto `procstudio`. A seleção de um projeto separado não move nem divide esse histórico. Para consultar um card PRC conhecido, substitua `N` pelo número:

```sh
tarefas --project procstudio task view PRC-N --json
```

Não mova cards PRC para outro projeto sem uma decisão explícita. Backlog, BacklogV2, cancelados e concluídos também fazem parte do histórico; não os descarte por não aparecerem no quadro de trabalho.

## Instalação e acesso

Obtenha o cliente `tarefas` aprovado no ambiente privado da equipe e instale-o como `~/.local/bin/tarefas`, com permissão de execução e esse diretório no `PATH`. O cliente requer Python 3, SSH e uma configuração de acesso ao NAS válida para a máquina e o usuário. A configuração e as chaves ficam fora deste repositório; não copie chaves privadas entre máquinas.

Verifique a disponibilidade local e depois a leitura real:

```sh
command -v tarefas
./agents/backlog task list --json
```

Se o comando estiver ausente, o wrapper explica a instalação e termina com código 127. Falhas de rede ou autenticação são falhas de acesso: registre o bloqueio, sem criar uma base local substituta. Instalação do executável, sozinha, não comprova acesso à base.

Não publique hostnames, IPs, caminhos privados do NAS, tokens ou conteúdo real de cards em documentação, testes ou evidências deste repositório.

## Convenções e corte pendente

As convenções oficiais de título, estado, prioridade, racional e QA continuam em [CLAUDE-LINEAR-ISSUES.md](CLAUDE-LINEAR-ISSUES.md). Este guia acrescenta o acesso de piloto e não muda essas regras nem autoriza novos executores. Preserve os identificadores de origem para localizar o histórico.

- Reviewer e Merger continuam seguindo o fluxo oficial do Linear; uma consulta ao NAS não autoriza fechar ou mover a cópia importada.
- Os prompts dos agentes são carregados da branch base. A presença deste guia numa branch de trabalho não comprova que os agentes em execução já o receberam.
- Antes do corte, conferir os escritores e consumidores ativos, trocar a fonte da fila de forma coordenada e comprovar a leitura nas máquinas que executam os agentes.
- Agendadores, runners, n8n e integrações de produto não são reconfigurados por este piloto.

A execução oficial pelo NAS só começa após uma decisão explícita de corte e a validação das integrações pendentes.
