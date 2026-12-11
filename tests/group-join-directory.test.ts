import test from 'node:test';
import assert from 'node:assert/strict';
import { groupByDirectory } from '../src/lib/groupJoinTracking.ts';

test('agrupa por diretório, conta entradas e guarda o último clique', () => {
  const out = groupByDirectory([
    { origin: 'dir_gruposdezap', created_at: '2026-12-01T10:00:00Z' },
    { origin: 'dir_gruposdezap', created_at: '2026-12-05T10:00:00Z' },
    { origin: 'dir_gruposdezap', created_at: '2026-12-03T10:00:00Z' },
    { origin: 'dir_outro', created_at: '2026-12-02T10:00:00Z' },
    { origin: 'dir_gruposdezap_telegram', created_at: '2026-12-02T11:00:00Z' },
  ]);
  assert.deepEqual(out, [
    { directory: 'gruposdezap', entries: 3, lastClick: '2026-12-05T10:00:00Z' },
    { directory: 'gruposdezap_telegram', entries: 1, lastClick: '2026-12-02T11:00:00Z' },
    { directory: 'outro', entries: 1, lastClick: '2026-12-02T10:00:00Z' },
  ]);
});

test('ignora origens que não são de diretório', () => {
  assert.deepEqual(
    groupByDirectory([
      { origin: 'html_home', created_at: '2026-12-01T10:00:00Z' },
      { origin: null, created_at: '2026-12-01T10:00:00Z' },
      { origin: 'dir_', created_at: '2026-12-01T10:00:00Z' },
    ]),
    []
  );
});
