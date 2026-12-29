import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { couponValidity as awin } from '../supabase/functions/sync-awin/validade.ts';
import { couponValidity as lomadee } from '../supabase/functions/sync-lomadee/handler.ts';

const now = new Date('2026-12-26T22:00:00Z');

for (const [rede, couponValidity] of [['Awin', awin], ['Lomadee', lomadee]] as const) {
  test(`${rede}: sem data da loja, não inventa validade`, () => {
    for (const endDate of [undefined, null, '', 'sem data']) {
      assert.deepEqual(couponValidity({ endDate, title: '10% OFF' }, now), { iso: null, text: '', expired: false });
    }
  });

  test(`${rede}: guarda a data real da loja`, () => {
    assert.deepEqual(couponValidity({ endDate: '2027-01-31T23:59:59Z' }, now), { iso: '2027-01-31T23:59:59.000Z', text: '31/01/2027', expired: false });
    assert.equal(couponValidity({ endDate: '2027-01-31' }, now).text, '31/01/2027'); // só o dia: não vira a véspera
    assert.equal(couponValidity({ endDate: '2026-12-25T23:59:59Z' }, now).expired, true);
  });

  test(`${rede}: data vencida escrita no cupom vale mais que a da rede`, () => {
    // Caso real da KaBuM: começou em 19/09/2025 e seguia no ar em 26/12/2026.
    const kabum = couponValidity({ title: 'R$50 OFF em itens da promoção. Válido até 20/09!', startDate: '2025-09-19T03:00:00Z', endDate: '2027-12-31T00:00:00Z' }, now);
    assert.deepEqual([kabum.text, kabum.expired], ['20/09/2025', true]);
    assert.equal(couponValidity({ title: 'Válido até 10/01', startDate: '2026-12-20T03:00:00Z' }, now).text, '10/01/2027'); // vira o ano
    assert.equal(couponValidity({ title: 'Válida até 05/02/27' }, now).text, '05/02/2027');
  });

  test(`${rede}: sem saber o ano, ou sem data de verdade, não adivinha`, () => {
    for (const title of ['Válido até 20/09!', 'Cupom de 10% válido em todos os produtos', 'Até 12x sem juros', 'Kids até 35% Off', 'Válido até 45/19']) {
      assert.equal(couponValidity({ title }, now).iso, null, title);
    }
  });
}

test('nenhuma sincronização volta a gravar validade móvel, e atualizar usa a mesma data de criar', () => {
  for (const file of ['../supabase/functions/sync-lomadee/handler.ts', '../supabase/functions/sync-awin/index.ts']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /rolling|setUTCDate/, file);
    assert.match(source, /expiry: couponData\.expiry,/, file);
  }
});
