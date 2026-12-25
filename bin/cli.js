#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');

const HELP = `Uso: npx claude-estagiario [opções]

Instala o subagente "estagiario" (Haiku) do Claude Code.

  --project   instala em ./.claude/agents (padrão: ~/.claude/agents)
  --force     substitui um arquivo existente e diferente
  -h, --help  mostra esta ajuda`;

function main() {
  const { values } = parseArgs({
    options: {
      project: { type: 'boolean' },
      force: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    console.log(HELP);
    return;
  }

  const source = path.join(__dirname, '..', 'agents', 'estagiario.md');
  const base = values.project ? process.cwd() : os.homedir();
  const dir = path.join(base, '.claude', 'agents');
  const target = path.join(dir, 'estagiario.md');
  const content = fs.readFileSync(source, 'utf8');

  if (fs.existsSync(target)) {
    if (fs.readFileSync(target, 'utf8') === content) {
      console.log(`Já instalado: ${target}`);
      return;
    }
    if (!values.force) {
      throw new Error(`${target} já existe e é diferente. Use --force para substituir.`);
    }
  }

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(target, content);
  console.log(`Instalado: ${target}`);
  console.log('Abra uma nova sessão do Claude Code e peça: "use o agente estagiario para ..."');
}

try {
  main();
} catch (error) {
  console.error(`Erro: ${error.message}`);
  process.exitCode = 1;
}
