/** Linhas por ida ao banco. O Supabase devolve no máximo 1.000, mesmo que o pedido diga 10.000. */
export const READ_PAGE_SIZE = 1000;
const MAX_PAGES = 200;

/**
 * Lê uma tabela inteira em páginas, da linha mais nova à mais antiga, pelo `id` (crescente no banco).
 * Só para quando vem uma página vazia: contar com "veio menos que 1.000" esconderia linhas se o limite do
 * Supabase baixar. Passou do teto → erro, nunca um total cortado em silêncio.
 */
export async function readAllRows<T extends { id: number }>(
  readPage: (beforeId: number | null) => Promise<T[]>
): Promise<T[]> {
  const rows: T[] = [];
  let beforeId: number | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const batch = await readPage(beforeId);
    if (batch.length === 0) return rows;
    rows.push(...batch);
    beforeId = batch[batch.length - 1].id;
  }
  throw new Error(`Mais de ${MAX_PAGES} páginas de cliques: escolha um período menor.`);
}
