#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { printStats } = require('../hooks/usage.cjs');

const HELP = `Uso: npx claude-estagiario [stats] [opções]

Instala o subagente "estagiario" (Haiku) do Claude Code e as métricas de uso.

  stats       mostra quantas vezes o estagiario foi usado
  --project   instala em ./.claude (padrão: ~/.claude)
  --force     substitui um agente existente e diferente
  -h, --help  mostra esta ajuda`;

function readSettings(file) {
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`${file} não é um JSON válido, nada foi alterado. ${error.message}`);
  }
}

// Copia o script para .claude (o cache do npx é descartável), registra o hook
// no settings.json e cria o comando /estagiario-stats.
function installMetrics(claudeDir, project) {
  const settingsFile = path.join(claudeDir, 'settings.json');
  const settings = readSettings(settingsFile);

  const script = path.join(claudeDir, 'estagiario', 'usage.cjs');
  fs.mkdirSync(path.dirname(script), { recursive: true });
  fs.copyFileSync(path.join(__dirname, '..', 'hooks', 'usage.cjs'), script);

  const hookPath = project ? '$CLAUDE_PROJECT_DIR/.claude/estagiario/usage.cjs' : script;
  const command = `node "${hookPath}" record`;
  settings.hooks ??= {};
  settings.hooks.SubagentStart ??= [];
  const registered = settings.hooks.SubagentStart.some((entry) =>
    entry.hooks?.some((hook) => hook.command === command),
  );
  if (!registered) {
    settings.hooks.SubagentStart.push({
      matcher: 'estagiario',
      hooks: [{ type: 'command', command }],
    });
    fs.writeFileSync(settingsFile, `${JSON.stringify(settings, null, 2)}\n`);
  }

  const stats = `node "${project ? '.claude/estagiario/usage.cjs' : script}" stats`;
  const commandsDir = path.join(claudeDir, 'commands');
  fs.mkdirSync(commandsDir, { recursive: true });
  fs.writeFileSync(
    path.join(commandsDir, 'estagiario-stats.md'),
    `---
description: Mostra quantas vezes o agente estagiario foi usado
allowed-tools: Bash(${stats})
---

!\`${stats}\`

Mostre a saída acima ao usuário como está.
`,
  );
  console.log(`Métricas ativas: ${settingsFile} (ver com /estagiario-stats)`);
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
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

  if (positionals.length) {
    if (positionals.join(' ') !== 'stats') {
      throw new Error(`comando desconhecido: ${positionals.join(' ')}`);
    }
    printStats();
    return;
  }

  const source = path.join(__dirname, '..', 'agents', 'estagiario.md');
  const claudeDir = path.join(values.project ? process.cwd() : os.homedir(), '.claude');
  const dir = path.join(claudeDir, 'agents');
  const target = path.join(dir, 'estagiario.md');
  const content = fs.readFileSync(source, 'utf8');

  // Antes do agente: quem já o tinha instalado (ou editado) também ganha as métricas.
  installMetrics(claudeDir, values.project);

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
