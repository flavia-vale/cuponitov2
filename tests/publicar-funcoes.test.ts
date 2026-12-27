import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, chmodSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;

/** Roda o script com uma ferramenta falsa: "ruim" sempre falha, "instavel" falha só na primeira vez. */
function publicar(...funcoes: string[]) {
  const dir = mkdtempSync(join(tmpdir(), 'publicar-'));
  for (const fn of ['boa', 'ruim', 'instavel']) {
    mkdirSync(join(dir, 'supabase/functions', fn), { recursive: true });
    writeFileSync(join(dir, 'supabase/functions', fn, 'index.ts'), '');
  }
  const log = join(dir, 'log');
  mkdirSync(join(dir, 'bin'));
  writeFileSync(join(dir, 'bin/supabase'), `#!/usr/bin/env bash
echo "$*" >> "${log}"
[ "$3" = ruim ] && exit 1
[ "$3" = instavel ] && [ "$(grep -c instavel "${log}")" -lt 2 ] && exit 1
exit 0
`);
  chmodSync(join(dir, 'bin/supabase'), 0o755);
  const run = spawnSync('bash', [join(root, 'scripts/publicar-funcoes.sh'), ...funcoes], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${join(dir, 'bin')}:${process.env.PATH}`, SUPABASE_PROJECT_REF: 'projeto', ESPERA_ENTRE_TENTATIVAS: '0' },
  });
  return { ...run, chamadas: existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : [] };
}

test('publica já confirmando, sem esperar resposta de ninguém', () => {
  const run = publicar('boa');
  assert.equal(run.status, 0);
  assert.deepEqual(run.chamadas, ['functions deploy boa --remote=projeto --use-api --yes']);
});

test('falha passageira: tenta de novo e termina bem', () => {
  const run = publicar('instavel');
  assert.equal(run.status, 0);
  assert.equal(run.chamadas.length, 2);
});

test('uma que falha de vez não impede as outras, e o erro diz qual faltou', () => {
  const run = publicar('ruim', 'boa');
  assert.equal(run.status, 1);
  assert.equal(run.chamadas.filter((c) => c.includes('ruim')).length, 3);
  assert.equal(run.chamadas.filter((c) => c.includes('boa')).length, 1);
  assert.match(run.stdout, /Não publicadas: ruim$/m);
});

test('pasta apagada é pulada e nome inválido é recusado', () => {
  assert.deepEqual([publicar('sumiu').status, publicar('sumiu').chamadas.length], [0, 0]);
  assert.deepEqual([publicar('--prune').status, publicar('--prune').chamadas.length], [1, 0]);
});

test('toda função declara verify_jwt, e a versão da ferramenta é fixa', () => {
  const config = readFileSync(join(root, 'supabase/config.toml'), 'utf8');
  for (const fn of readdirSync(join(root, 'supabase/functions'))) {
    assert.match(config, new RegExp(`\\[functions\\.${fn}\\]\\nverify_jwt = (true|false)`), fn);
  }
  const workflow = readFileSync(join(root, '.github/workflows/deploy-supabase-functions.yml'), 'utf8');
  assert.match(workflow, /version: \d+\.\d+\.\d+/);
});
