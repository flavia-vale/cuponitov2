import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SNOOZE_AFTER_CLOSE, readTime, shouldShowInvite, writeTime } from '../src/lib/offerReturnInvite.ts';

const now = 1_800_000_000_000;

test('só convida quem abriu uma oferta e voltou', () => {
  assert.equal(shouldShowInvite({ openedAt: null, snoozeUntil: null, now }), false);
  assert.equal(shouldShowInvite({ openedAt: now - 500, snoozeUntil: null, now }), false); // ainda no clique
  assert.equal(shouldShowInvite({ openedAt: now - 30_000, snoozeUntil: null, now }), true);
  assert.equal(shouldShowInvite({ openedAt: now - 3 * 3_600_000, snoozeUntil: null, now }), false); // outra visita
});

test('quem fechou não vê de novo durante o descanso', () => {
  const snoozeUntil = now + SNOOZE_AFTER_CLOSE;
  assert.equal(shouldShowInvite({ openedAt: now - 30_000, snoozeUntil, now }), false);
  const later = snoozeUntil + 1;
  assert.equal(shouldShowInvite({ openedAt: later - 30_000, snoozeUntil, now: later }), true);
});

test('armazenamento bloqueado não quebra a página', () => {
  const blocked = () => { throw new Error('bloqueado'); };
  assert.equal(readTime(blocked, 'x'), null);
  assert.doesNotThrow(() => writeTime(blocked, 'x', 1));
});
