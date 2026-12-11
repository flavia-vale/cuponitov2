// llms.txt gerado: topo e rodapé fixos (do arquivo de reserva) + a lista de grupos vinda do banco.
// Sem imports de propósito: api/llms.ts importa este arquivo na função da Vercel.

export type LlmsGroup = {
  slug: string;
  page_type?: string | null;
  h1?: string | null;
  group_name?: string | null;
  topics?: string | null;
  offer_volume?: string | null;
  sort_order?: number | null;
};

export const LLMS_BASE_URL = 'https://www.cuponito.com.br';

// Mesma regra de `pagePath` (src/lib/whatsappGroup.ts), copiada pelo mesmo motivo do api/sitemap.ts.
export function llmsGroupPath(group: Pick<LlmsGroup, 'slug' | 'page_type'>): string {
  if (group.page_type === 'offers') return `/ofertas/${group.slug}`;
  return group.slug === 'principal' ? '/grupo-whatsapp' : `/grupo-whatsapp/${group.slug}`;
}

/** "- Promo Celular, celulares, cerca de 5 ofertas por dia: https://…" (sem número quando a página não informa). */
export function llmsGroupLine(group: LlmsGroup): string {
  const name = group.group_name?.trim() || group.h1?.trim() || group.slug;
  const parts = [name, group.topics?.trim(), group.offer_volume?.trim()].filter(Boolean);
  return `- ${parts.join(', ')}: ${LLMS_BASE_URL}${llmsGroupPath(group)}`;
}

const GROUP_URL = /^https:\/\/www\.cuponito\.com\.br\/(?:grupo-whatsapp(?:\/[^\s]*)?|ofertas\/[^\s]+)$/;
const GROUPS_START = '- Grupo de ofertas e promoções no WhatsApp:';
const FOOTER_START = '## Posts em destaque';

export function urlsOf(text: string): string[] {
  return [...text.matchAll(/https?:\/\/[^\s)]+/g)].map(match => match[0].replace(/[.,;]+$/, ''));
}

/**
 * Parte o arquivo de reserva em topo, bloco do meio e rodapé. Do meio ficam só as entradas que NÃO são
 * página de grupo (diretório, achadinhos de hoje, Telegram, guias do blog): as de grupo saem do banco.
 * Entrada = linha sem recuo + as linhas recuadas logo abaixo.
 */
export function splitLlmsTemplate(text: string): { header: string; fixed: string; footer: string } {
  const start = text.indexOf(GROUPS_START);
  const end = text.indexOf(FOOTER_START);
  if (start === -1 || end === -1 || end < start) return { header: text, fixed: '', footer: '' };
  const entries: string[][] = [];
  for (const line of text.slice(start, end).split('\n')) {
    if (!line.trim()) continue;
    if (/^\s/.test(line) && entries.length) entries[entries.length - 1].push(line);
    else entries.push([line]);
  }
  const fixed = entries
    .filter(entry => !urlsOf(entry.join('\n')).every(url => GROUP_URL.test(url)))
    .map(entry => entry.join('\n'))
    .join('\n');
  return { header: text.slice(0, start), fixed, footer: text.slice(end) };
}

/** Topo + grupos (na ordem do diretório: sort_order, depois slug) + entradas fixas + rodapé. */
export function buildLlmsTxt(header: string, groups: LlmsGroup[], footer: string, fixed = ''): string {
  const ordered = [...groups].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.slug.localeCompare(b.slug));
  const body = [...ordered.map(llmsGroupLine), ...(fixed ? [fixed] : [])].join('\n');
  return `${header}${body}\n\n${footer}`;
}
