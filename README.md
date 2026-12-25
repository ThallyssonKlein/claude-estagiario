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

## Remover

Apague `estagiario.md` da pasta onde foi instalado.
