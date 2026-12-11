import test from 'node:test';
import assert from 'node:assert/strict';
import { bestCouponSeal, couponSeal, couponSealLabel } from '../src/lib/couponTrust.ts';

const now = new Date('2026-12-11T15:00:00Z');

test('verificado nos últimos 30 dias', () => {
  const seal = couponSeal({ verified_at: '2026-12-01T12:00:00Z', last_seen_at: '2026-12-10T12:00:00Z' }, now);
  assert.equal(seal.kind, 'verificado');
  assert.equal(couponSealLabel(seal), 'Verificado em 01/12');
});

test('verificado com mais de 30 dias cai para visto', () => {
  const seal = couponSeal({ verified_at: '2026-10-01T12:00:00Z', last_seen_at: '2026-12-10T12:00:00Z' }, now);
  assert.equal(couponSealLabel(seal), 'Visto em 10/12');
});

test('verificado antigo sem visto cai para atualizado', () => {
  const seal = couponSeal({ verified_at: '2026-10-01T12:00:00Z', updated_at: '2026-12-09T12:00:00Z' }, now);
  assert.equal(couponSealLabel(seal), 'Atualizado em 09/12');
});

test('visto sem verificação', () => {
  assert.equal(couponSeal({ last_seen_at: '2026-12-11T12:00:00Z' }, now).kind, 'visto');
});

test('sem nenhuma data: nenhum selo e rótulo nulo', () => {
  const seal = couponSeal({}, now);
  assert.deepEqual(seal, { kind: 'nenhum' });
  assert.equal(couponSealLabel(seal), null);
});

test('datas inválidas são ignoradas', () => {
  assert.equal(couponSeal({ verified_at: 'lixo', last_seen_at: 'x', updated_at: '' }, now).kind, 'nenhum');
  assert.equal(couponSeal({ verified_at: 'lixo', updated_at: '2026-12-09T12:00:00Z' }, now).kind, 'atualizado');
});

test('dia no fuso de São Paulo (madrugada UTC ainda é o dia anterior)', () => {
  assert.equal(couponSealLabel({ kind: 'verificado', at: '2026-12-11T01:00:00Z' }), 'Verificado em 10/12');
});

test('melhor selo da página: verificado ganha de visto; empate pega o mais recente', () => {
  const best = bestCouponSeal(
    [
      { last_seen_at: '2026-12-11T10:00:00Z' },
      { verified_at: '2026-12-02T10:00:00Z' },
      { verified_at: '2026-12-05T10:00:00Z' },
    ],
    now
  );
  assert.equal(couponSealLabel(best), 'Verificado em 05/12');
  assert.deepEqual(bestCouponSeal([], now), { kind: 'nenhum' });
});
