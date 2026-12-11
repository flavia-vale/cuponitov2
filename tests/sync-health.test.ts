import test from 'node:test';
import assert from 'node:assert/strict';
import { accountsFailingInARow, type SyncLogLite } from '../src/lib/syncHealth.ts';

const log = (account_id: string, started_at: string, status: string, error_message: string | null = null): SyncLogLite => ({
  account_id, started_at, status, error_message,
});

test('3 erros seguidos aparecem', () => {
  const out = accountsFailingInARow([
    log('a', '2026-12-10T10:00:00Z', 'error', 'x'),
    log('a', '2026-12-10T11:00:00Z', 'error', 'y'),
    log('a', '2026-12-10T12:00:00Z', 'error', 'z'),
  ]);
  assert.deepEqual(out, [{ account_id: 'a', last_error: 'z', since: '2026-12-10T10:00:00Z' }]);
});

test('erro, sucesso, erro não aparece (o mais recente é erro, mas há sucesso entre os 3 últimos)', () => {
  const out = accountsFailingInARow([
    log('a', '2026-12-10T10:00:00Z', 'error'),
    log('a', '2026-12-10T11:00:00Z', 'success'),
    log('a', '2026-12-10T12:00:00Z', 'error'),
  ]);
  assert.deepEqual(out, []);
});

test('menos de 3 logs não aparece', () => {
  assert.deepEqual(accountsFailingInARow([log('a', '2026-12-10T10:00:00Z', 'error'), log('a', '2026-12-10T11:00:00Z', 'error')]), []);
});

test('ordena por data, não pela ordem do array', () => {
  // O sucesso é o mais antigo: fora dos 3 mais recentes, então a conta falha.
  const out = accountsFailingInARow([
    log('a', '2026-12-10T12:00:00Z', 'error', 'z'),
    log('a', '2026-12-10T09:00:00Z', 'success'),
    log('a', '2026-12-10T10:00:00Z', 'error'),
    log('a', '2026-12-10T11:00:00Z', 'error'),
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].last_error, 'z');
  assert.equal(out[0].since, '2026-12-10T10:00:00Z');
});

test('contas são avaliadas separadamente', () => {
  const out = accountsFailingInARow([
    log('a', '2026-12-10T10:00:00Z', 'error'),
    log('b', '2026-12-10T10:00:00Z', 'success'),
    log('a', '2026-12-10T11:00:00Z', 'error'),
    log('b', '2026-12-10T11:00:00Z', 'error'),
    log('a', '2026-12-10T12:00:00Z', 'error'),
    log('b', '2026-12-10T12:00:00Z', 'error'),
  ]);
  assert.deepEqual(out.map(o => o.account_id), ['a']);
});
