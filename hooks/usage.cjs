#!/usr/bin/env node
// Métricas de uso do subagente estagiario. Tudo fica local, nada vai pela rede.
//   record  chamado pelo hook SubagentStart (payload JSON no stdin)
//   stats   imprime o resumo
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const AGENT = 'estagiario';
const DATA_FILE = path.join(os.homedir(), '.claude', 'estagiario', 'usage.jsonl');

// Data local (AAAA-MM-DD): em UTC o uso da noite cairia no dia seguinte.
function localDay(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function record() {
  const payload = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (payload.agent_type !== AGENT) return;
  const now = new Date();
  const event = {
    day: localDay(now),
    ts: now.toISOString(),
    session_id: payload.session_id,
    agent_id: payload.agent_id,
    project: path.basename(payload.cwd || ''),
  };
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.appendFileSync(DATA_FILE, `${JSON.stringify(event)}\n`);
}

function readEvents() {
  let text;
  try {
    text = fs.readFileSync(DATA_FILE, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const events = new Map();
  for (const [index, line] of text.split('\n').entries()) {
    try {
      const event = JSON.parse(line);
      // Instalação global + de projeto dispara o hook duas vezes por uso.
      events.set(event.agent_id || index, event);
    } catch {
      // linha vazia ou corrompida
    }
  }
  return [...events.values()];
}

function printStats() {
  const events = readEvents();
  if (!events.length) {
    console.log('Estagiário: nenhum uso registrado ainda.');
    return;
  }
  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(today.getDate() - 6);
  const days = events.map((e) => e.day).sort();
  const projects = new Map();
  for (const e of events) {
    const name = e.project || '?';
    projects.set(name, (projects.get(name) || 0) + 1);
  }

  console.log('Uso do estagiário');
  console.log(`  Total:           ${events.length}`);
  console.log(`  Hoje:            ${days.filter((d) => d === localDay(today)).length}`);
  console.log(`  Últimos 7 dias:  ${days.filter((d) => d >= localDay(weekAgo)).length}`);
  console.log(`  Sessões:         ${new Set(events.map((e) => e.session_id)).size}`);
  console.log(`  Primeiro/último: ${days[0]} / ${days.at(-1)}`);
  console.log('  Por projeto:');
  for (const [name, n] of [...projects].sort((a, b) => b[1] - a[1]).slice(0, 10)) {
    console.log(`    ${String(n).padStart(4)}  ${name}`);
  }
  console.log(`  Arquivo:         ${DATA_FILE}`);
}

module.exports = { printStats };

if (require.main === module) {
  if (process.argv[2] === 'record') {
    // Um problema nas métricas nunca deve atrapalhar a sessão.
    try {
      record();
    } catch {}
  } else {
    printStats();
  }
}
