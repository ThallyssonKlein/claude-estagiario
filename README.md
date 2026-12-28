# claude-estagiario

Instala no Claude Code o subagente `estagiario`, que usa o modelo Haiku para tarefas simples: categorizar, extrair, formatar, converter, renomear, buscar e fazer edições pontuais.

## Instalação

```sh
npx claude-estagiario             # ~/.claude/agents (todos os projetos)
npx claude-estagiario --project   # ./.claude/agents (só o projeto atual)
npx claude-estagiario --force     # substitui uma versão diferente
```

## Uso

Abra uma nova sessão do Claude Code e peça:

> use o agente estagiario para categorizar estes itens: ...

O agente tem acesso a `Read, Grep, Glob, Edit, Write, Bash`. Para restringir, edite a linha `tools` do arquivo instalado.

## Métricas de uso

O instalador também registra um hook `SubagentStart` no `settings.json` (global ou do projeto) que conta cada vez que o `estagiario` é chamado. Para ver os números:

```sh
npx claude-estagiario stats
```

Ou, dentro do Claude Code, `/estagiario-stats`. Mostra total, hoje, últimos 7 dias, sessões e uso por projeto.

Os dados ficam só na sua máquina, em `~/.claude/estagiario/usage.jsonl`. A contagem começa na primeira sessão aberta depois da instalação.

Quem já tinha a versão anterior só precisa rodar o instalador de novo.

## Remover

Na pasta `.claude` onde foi instalado, apague `agents/estagiario.md`, `commands/estagiario-stats.md`, `estagiario/` e a entrada `estagiario` em `hooks.SubagentStart` no `settings.json`.
