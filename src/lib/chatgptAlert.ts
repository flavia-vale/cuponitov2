// Aviso de queda das visitas do ChatGPT que clicam em "Entrar no grupo" (docs/plano-queda-dezembro-2026-12-28.md).
// Em 18/12/2026 elas caíram à metade e só foram notadas dez dias depois. Módulo puro, testado em tests/.
import { visitSourceLabel } from './groupJoinTracking';

/** Dias lidos: os 2 últimos completos, os 14 de comparação e folga para o dia de hoje, que ainda não acabou. */
export const CHATGPT_ALERT_DAYS = 18;
const RECENT_DAYS = 2;
const BASE_DAYS = 14;
const PAGE_BASE_DAYS = 7;
/** Abaixo disto, a variação de um dia para o outro já parece queda. */
const MIN_BASE_VISITS_PER_DAY = 5;
const MIN_PAGE_VISITS = 14;
const DROP_RATIO = 0.5;
/** Quem abre vários grupos da mesma página em sequência é uma visita só. */
const SAME_VISIT_MS = 10 * 60_000;

export interface ChatgptAlert {
  /** Queda do site todo; null = sem queda. */
  site: { before: number; now: number } | null;
  /** Páginas que recebiam gente do ChatGPT e ficaram dois dias completos sem ninguém. */
  pages: Array<{ path: string; before: number }>;
}

interface Click {
  created_at: string;
  origin: string | null;
  page_path: string | null;
  device: string;
  source?: string | null;
}

const SAO_PAULO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/**
 * Compara dias completos (hoje fica fora). Site: média dos 2 últimos dias abaixo da metade da média dos 14
 * anteriores. Página: 14 ou mais visitas em 7 dias e nenhuma nos 2 seguintes. No histórico de 09/11 a 27/12/2026 o
 * aviso do site sairia com os dados de 19/12 e não teria alarme antes disso.
 */
export function chatgptAlert(clicks: Click[], now: Date = new Date()): ChatgptAlert {
  const days = new Map<string, number>(); // dia → quantos dias atrás (1 = ontem)
  for (let i = 1; i <= RECENT_DAYS + BASE_DAYS; i += 1) days.set(SAO_PAULO_DAY.format(new Date(now.getTime() - i * 86_400_000)), i);

  const site: number[] = new Array(RECENT_DAYS + BASE_DAYS + 1).fill(0);
  const byPage = new Map<string, number[]>();
  const lastClick = new Map<string, number>();
  const sorted = clicks
    .filter(click => !click.origin?.startsWith('html_') && visitSourceLabel(click.source) === 'ChatGPT')
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  for (const click of sorted) {
    const at = Date.parse(click.created_at);
    const page = click.page_path ?? '(sem página)';
    const visit = `${page}|${click.device}`;
    const previous = lastClick.get(visit);
    lastClick.set(visit, at);
    if (previous !== undefined && at - previous < SAME_VISIT_MS) continue;
    const ago = days.get(SAO_PAULO_DAY.format(new Date(at)));
    if (!ago) continue;
    site[ago] += 1;
    if (!byPage.has(page)) byPage.set(page, new Array(site.length).fill(0));
    byPage.get(page)![ago] += 1;
  }

  const recent = sum(site.slice(1, 1 + RECENT_DAYS)) / RECENT_DAYS;
  const base = sum(site.slice(1 + RECENT_DAYS)) / BASE_DAYS;
  const pages = [...byPage.entries()]
    .map(([path, visits]) => ({
      path,
      recent: sum(visits.slice(1, 1 + RECENT_DAYS)),
      before: sum(visits.slice(1 + RECENT_DAYS, 1 + RECENT_DAYS + PAGE_BASE_DAYS)),
    }))
    .filter(page => page.recent === 0 && page.before >= MIN_PAGE_VISITS)
    .sort((a, b) => b.before - a.before)
    .map(({ path, before }) => ({ path, before }));
  return {
    site: base >= MIN_BASE_VISITS_PER_DAY && recent < base * DROP_RATIO ? { before: base, now: recent } : null,
    pages,
  };
}
