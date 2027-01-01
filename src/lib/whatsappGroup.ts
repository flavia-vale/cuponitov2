// Regras das páginas do grupo de ofertas no WhatsApp (/grupo-whatsapp).
// Módulo puro (sem Supabase nem React) porque o prerender do Edge e o React
// precisam chegar ao MESMO texto e ao MESMO link — o HTML do servidor e a
// página montada no navegador não podem divergir.

/** Linha da tabela servida em /grupo-whatsapp (sem sufixo). */
export const GROUP_HUB_SLUG = 'principal';

export const GROUP_BASE_PATH = '/grupo-whatsapp';

/** Páginas de ofertas do dia por nicho (mesma tabela das páginas do grupo, `page_type = 'offers'`). */
export const OFFERS_BASE_PATH = '/ofertas';

/** Diretório com todos os grupos de promoção do Cuponito (`page_type = 'directory'`, uma linha só). */
export const DIRECTORY_PATH = '/grupos-de-promocao';

export interface GroupFaqItem {
  question: string;
  answer: string;
}

export interface WhatsappGroupInfo {
  group_name: string;
  offers_per_day: string;
  stores: string;
  admins_only: boolean;
  channel_url: string;
  /** Grupo de nicho: volume em frase pronta ("cerca de 5 ofertas por dia"). Vazio = não informado. */
  volume?: string;
  /** Contagem regressiva no botão do grupo (painel): nome da data, ex.: "Black Friday". Vazio = sem contagem. */
  countdown_label?: string;
  /** Data da contagem, AAAA-MM-DD. Depois dela a contagem some sozinha. */
  countdown_date?: string;
}

export interface WhatsappGroupPageData {
  slug: string;
  store_slug: string | null;
  title: string;
  h1: string;
  meta_description: string;
  intro: string;
  content: string;
  faq: unknown;
  join_url: string | null;
  sort_order: number;
  updated_at: string | null;
  /** Grupo de nicho: nome do grupo no WhatsApp (vazio = o grupo geral). */
  group_name?: string | null;
  /** Grupo de nicho: o que chega nele (ex.: "tecnologia, games e informática"). */
  topics?: string | null;
  /** `offers` = página de ofertas (/ofertas/<slug>); vazio ou `group` = página do grupo. */
  page_type?: string | null;
  /** Página de ofertas: termos que filtram as ofertas do grupo (separados por vírgula). */
  offer_terms?: string | null;
  /** Grupo de nicho: quantas ofertas chegam, em frase pronta ("cerca de 2 ofertas por semana"). */
  offer_volume?: string | null;
  /** Canal do Telegram com as mesmas ofertas (https://t.me/<nome>). Vazio = sem botão do Telegram. */
  telegram_url?: string | null;
  /** Seção do diretório /grupos-de-promocao em que o grupo aparece ("Tecnologia"). Vazio = fora do diretório. */
  directory_section?: string | null;
  /** Título da faixa de ofertas na home ("Principais ofertas de tech hoje"). Vazio = fora da home. */
  home_row_title?: string | null;
  /** Posição da faixa na home (menor = mais acima). */
  home_row_order?: number | null;
  /** Produtos da faixa na home ("fralda, berco, -cortina"). Vazio = o produto da página. */
  home_row_terms?: string | null;
}

/**
 * Link Inteligente (linkdivulgador.com.br): troca de grupo quando um lota e conta
 * clique por dia. Convite direto (chat.whatsapp.com) morre quando o grupo enche
 * ou o convite é revogado — foi o que quebrou os botões antigos do site.
 * Só vale como padrão: o link em uso vem de `site_settings.global_links`.
 */
export const DEFAULT_JOIN_URL = 'https://linkdivulgador.com.br/g/ofertas-fafaciane';

export const DEFAULT_CHANNEL_URL = 'https://whatsapp.com/channel/0029Vb7lYdN30LKPIIWG2i2O';

export const DEFAULT_GROUP_INFO: WhatsappGroupInfo = {
  group_name: 'Grupo de Ofertas Fafaciane',
  offers_per_day: 'cerca de 200',
  stores: 'Shopee, Mercado Livre, Amazon, Magalu e Shein',
  admins_only: true,
  channel_url: DEFAULT_CHANNEL_URL,
};

export function groupPagePath(slug: string): string {
  return slug === GROUP_HUB_SLUG ? GROUP_BASE_PATH : `${GROUP_BASE_PATH}/${slug}`;
}

export function isOffersPage(page: Pick<WhatsappGroupPageData, 'page_type'> | null | undefined): boolean {
  return page?.page_type === 'offers';
}

/**
 * Página de Natal fora de época (26/12 a 30/09) não vai para os destaques da home. A página continua no ar
 * e volta sozinha em outubro, quando a procura começa a subir.
 */
export function isInSeason(slug: string, now: Date = new Date()): boolean {
  if (!/(?:^|-)natal(?:-|$)/.test(slug)) return true;
  const [month, day] = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', month: 'numeric', day: 'numeric' })
    .format(now).split('/').map(Number);
  return month === 10 || month === 11 || (month === 12 && day <= 25);
}

export function isDirectoryPage(page: Pick<WhatsappGroupPageData, 'page_type'> | null | undefined): boolean {
  return page?.page_type === 'directory';
}

/** Endereço da página pelo tipo: /grupos-de-promocao, /ofertas/<slug> ou /grupo-whatsapp/<slug>. */
export function pagePath(page: Pick<WhatsappGroupPageData, 'slug' | 'page_type'>): string {
  if (isDirectoryPage(page)) return DIRECTORY_PATH;
  return isOffersPage(page) ? `${OFFERS_BASE_PATH}/${page.slug}` : groupPagePath(page.slug);
}

export interface DirectoryGroup {
  slug: string;
  name: string;
  topics: string;
  /** "cerca de 50 ofertas por dia"; vazio = não informado (nunca inventar número). */
  volume: string;
  /** Página do grupo no site; null = página despublicada (o grupo só tem o botão). */
  pagePath: string | null;
  /** O grupo tem canal do Telegram com as mesmas ofertas. */
  hasTelegram: boolean;
  /** `sort_order` da página: desempata a ordem quando há volume medido. */
  sortOrder?: number;
  /** Ofertas dos últimos 7 dias (view `group_offer_stats`); null/ausente = sem medição. */
  offers7d?: number | null;
}

export interface DirectorySection {
  name: string;
  groups: DirectoryGroup[];
}

/**
 * Seções do diretório: os grupos com `directory_section`, publicados ou não (página
 * despublicada pode guardar só o link de um grupo, ex.: festas), na ordem do
 * `sort_order`. A seção vem na ordem do primeiro grupo dela. Mesma regra no React
 * e no prerender.
 */
export function buildDirectorySections(
  pages: Array<WhatsappGroupPageData & { is_published?: boolean | null }>,
  globalInfo: WhatsappGroupInfo
): DirectorySection[] {
  const sections = new Map<string, DirectoryGroup[]>();
  [...pages]
    .filter(page => page.directory_section?.trim() && !isDirectoryPage(page))
    .sort((a, b) => a.sort_order - b.sort_order || a.slug.localeCompare(b.slug))
    .forEach(page => {
      const info = groupInfoForPage(globalInfo, page);
      const section = page.directory_section!.trim();
      const group: DirectoryGroup = {
        slug: page.slug,
        name: info.group_name,
        topics: info.stores,
        volume: groupVolumeFact(info) ?? '',
        pagePath: page.is_published === false ? null : pagePath(page),
        hasTelegram: Boolean(safeTelegramUrl(page.telegram_url)),
        sortOrder: page.sort_order,
      };
      sections.set(section, [...(sections.get(section) ?? []), group]);
    });
  return [...sections.entries()].map(([name, groups]) => ({ name, groups }));
}

/** Linha da view `group_offer_stats` (migration 20261211170000), já ligada à página do grupo. */
export interface GroupOfferStats {
  offers_7d: number;
  first_sent_at: string | null;
  last_sent_at?: string | null;
}

/** Frase única antes da lista quando os grupos estão ordenados pela medição (React e HTML do servidor). */
export const DIRECTORY_SORT_NOTE = 'Em cada assunto, os grupos com mais ofertas na última semana vêm primeiro.';

const WEEK_MS = 7 * 86_400_000;

/**
 * "cerca de N ofertas por dia" pela média de 7 dias. Menos de 1 por dia → "cerca de N ofertas por
 * semana" (N = ofertas dos 7 dias). Sem 7 dias completos de arquivo, ou sem oferta, ou sem medição → null.
 */
export function computedOfferVolume(stats: GroupOfferStats | null | undefined, now: Date = new Date()): string | null {
  if (!stats || !(stats.offers_7d > 0) || !stats.first_sent_at) return null;
  const first = Date.parse(stats.first_sent_at);
  if (Number.isNaN(first) || now.getTime() - first < WEEK_MS) return null;
  const perDay = stats.offers_7d / 7;
  if (perDay < 1) return `cerca de ${stats.offers_7d} ${stats.offers_7d === 1 ? 'oferta' : 'ofertas'} por semana`;
  const rounded = Math.round(perDay);
  return `cerca de ${rounded} ${rounded === 1 ? 'oferta' : 'ofertas'} por dia`;
}

/** Volume exibido: o medido vence o digitado no painel; sem nenhum dos dois, null (nunca inventar número). */
export function displayOfferVolume(computed: string | null | undefined, manual: string | null | undefined): string | null {
  return computed?.trim() || manual?.trim() || null;
}

/** Ordem dos cartões dentro da seção: mais ofertas na semana primeiro (sem medição por último), empate por `sort_order`. */
export function sortDirectoryGroups<T extends { offers7d: number | null; sortOrder: number }>(groups: T[]): T[] {
  return [...groups].sort(
    (a, b) => (b.offers7d ?? -1) - (a.offers7d ?? -1) || a.sortOrder - b.sortOrder
  );
}

/**
 * Prova própria do diretório: quantas ofertas o site registrou na semana, com a data, e quais grupos mandam
 * mais e menos mensagens. Só entra em "mais" e "menos" quem tem 7 dias completos de arquivo.
 */
export function directorySummary(
  sections: DirectorySection[],
  statsBySlug: Record<string, GroupOfferStats>,
  now: Date = new Date()
): string | null {
  const active = sections
    .flatMap(section => section.groups)
    .map(group => ({ name: group.name, stats: statsBySlug[group.slug] }))
    .filter(item => item.stats?.offers_7d > 0);
  if (active.length < 2) return null;
  const total = active.reduce((sum, item) => sum + item.stats.offers_7d, 0);
  const day = now.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const first = `Nos 7 dias até ${day}, o site registrou ${total.toLocaleString('pt-BR')} ofertas em ${active.length} destes grupos.`;
  const measured = active
    .map(item => ({ ...item, volume: computedOfferVolume(item.stats, now) }))
    .filter(item => item.volume)
    .sort((a, b) => b.stats.offers_7d - a.stats.offers_7d);
  if (measured.length < 2) return first;
  const most = measured[0];
  const least = measured[measured.length - 1];
  return `${first} O que mais manda é o ${most.name} (${most.volume}); o que menos manda é o ${least.name} (${least.volume}).`;
}

/**
 * Aplica a medição de ofertas às seções do diretório: volume medido no lugar do digitado e ordem por
 * ofertas da semana. Sem nenhuma medição devolve as seções como vieram (a página sai igual à de antes).
 * Mesma função no React e no prerender.
 */
export function applyOfferStats(
  sections: DirectorySection[],
  statsBySlug: Record<string, GroupOfferStats>,
  now: Date = new Date()
): { sections: DirectorySection[]; hasStats: boolean; summary: string | null } {
  const hasStats = Object.keys(statsBySlug).length > 0;
  if (!hasStats) return { sections, hasStats, summary: null };
  return {
    hasStats,
    summary: directorySummary(sections, statsBySlug, now),
    sections: sections.map(section => ({
      ...section,
      groups: sortDirectoryGroups(
        section.groups.map(group => {
          const stats = statsBySlug[group.slug];
          return {
            ...group,
            offers7d: stats ? stats.offers_7d : null,
            sortOrder: group.sortOrder ?? 0,
            volume: displayOfferVolume(computedOfferVolume(stats, now), group.volume) ?? '',
          };
        })
      ),
    })),
  };
}

/** Valor do `site_settings` mesclado com o padrão: chave faltando não pode sumir da página. */
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function mergeGroupInfo(raw: unknown): WhatsappGroupInfo {
  if (!raw || typeof raw !== 'object') return DEFAULT_GROUP_INFO;
  const value = raw as Partial<Record<keyof WhatsappGroupInfo, unknown>>;
  const text = (key: 'group_name' | 'offers_per_day' | 'stores' | 'channel_url') =>
    typeof value[key] === 'string' ? (value[key] as string).trim() : DEFAULT_GROUP_INFO[key];
  return {
    group_name: text('group_name') || DEFAULT_GROUP_INFO.group_name,
    offers_per_day: text('offers_per_day') || DEFAULT_GROUP_INFO.offers_per_day,
    stores: text('stores') || DEFAULT_GROUP_INFO.stores,
    admins_only: typeof value.admins_only === 'boolean' ? value.admins_only : DEFAULT_GROUP_INFO.admins_only,
    channel_url: safeExternalUrl(text('channel_url')) ?? '',
    countdown_label: typeof value.countdown_label === 'string' ? value.countdown_label.trim().slice(0, 40) : '',
    countdown_date:
      typeof value.countdown_date === 'string' && ISO_DAY.test(value.countdown_date.trim())
        ? value.countdown_date.trim()
        : '',
  };
}

/** Página que responde "grupo de ofertas é confiável?" (2ª mais citada pela IA do Google em 09/11). */
export const TRUST_POST_PATH = '/blog/grupo-de-ofertas-whatsapp-e-confiavel';

/**
 * Fatos de confiança das páginas do grupo (docs/plano-leads-quentes-2026-11-10.md, frente C).
 * A dúvida "é confiável?" é a que a IA do Google mais responde sobre grupo de ofertas.
 */
export const GROUP_TRUST_FACTS: ReadonlyArray<{ label: string; value: string }> = [
  { label: 'Para sair', value: 'é só sair do grupo, quando quiser; não tem cadastro' },
  {
    label: 'Como o grupo se mantém',
    value: 'links de afiliado: a loja paga uma comissão ao Cuponito e você paga o mesmo preço',
  },
];

/**
 * O que os grupos do Cuponito NÃO fazem (confirmado pela Flávia em 15/11/2026;
 * docs/faz-nao-faz-grupo-rascunho-2026-11-15.md). Fonte única: páginas de grupo,
 * páginas de ofertas (React e HTML do servidor) e `public/llms-reserva.txt (e o /llms.txt gerado por api/llms.ts)`, que o
 * `npm run seo:entrega` confere frase por frase. Mudou aqui, muda no llms.txt.
 */
export const GROUP_DOES_NOT: ReadonlyArray<string> = [
  'Não vende nada e nunca pede PIX, cartão ou pagamento.',
  'Não pede dados pessoais, senha nem código do WhatsApp.',
  'Não chama ninguém no privado.',
  'Não adiciona ninguém sem pedir; dá para sair quando quiser.',
  'Não garante o preço: a oferta pode acabar ou mudar na loja a qualquer momento.',
  'Não é loja: a compra, a entrega e a troca são com a loja.',
];

export const GROUP_DOES_NOT_TITLE = 'O que o grupo não faz';

export interface SeasonCountdown {
  label: string;
  /** "sexta, 27/11" */
  dateText: string;
  daysLeft: number;
}

const COUNTDOWN_MAX_DAYS = 45;
const SAO_PAULO_ISO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });
const WEEKDAY_PT = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' });

/** Contagem para a data do painel (fuso de São Paulo). Some no dia seguinte à data e a mais de 45 dias dela. */
export function seasonCountdown(info: WhatsappGroupInfo, now: Date = new Date()): SeasonCountdown | null {
  const label = info.countdown_label?.trim();
  const date = info.countdown_date?.trim();
  if (!label || !date || !ISO_DAY.test(date)) return null;
  const target = Date.parse(`${date}T00:00:00Z`);
  const today = Date.parse(`${SAO_PAULO_ISO_DAY.format(now)}T00:00:00Z`);
  if (Number.isNaN(target) || Number.isNaN(today)) return null;
  const daysLeft = Math.round((target - today) / 86_400_000);
  if (daysLeft < 0 || daysLeft > COUNTDOWN_MAX_DAYS) return null;
  const [, month, day] = date.split('-');
  return { label, dateText: `${WEEKDAY_PT.format(new Date(target)).replace('-feira', '')}, ${day}/${month}`, daysLeft };
}

/** Texto da contagem: "Black Friday: sexta, 27/11 · faltam 17 dias". */
export function seasonCountdownText(countdown: SeasonCountdown): string {
  if (countdown.daysLeft === 0) return `É hoje: ${countdown.label}`;
  if (countdown.daysLeft === 1) return `${countdown.label} é amanhã (${countdown.dateText})`;
  return `${countdown.label}: ${countdown.dateText} · faltam ${countdown.daysLeft} dias`;
}

/** FAQ vem de JSONB editável no painel: item sem pergunta ou resposta fica fora (FAQPage inválido derruba o rich result). */
export function parseGroupFaq(raw: unknown): GroupFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(item => {
      if (!item || typeof item !== 'object') return null;
      const { question, answer } = item as Record<string, unknown>;
      if (typeof question !== 'string' || typeof answer !== 'string') return null;
      const q = question.trim();
      const a = answer.trim();
      return q && a ? { question: q, answer: a } : null;
    })
    .filter((item): item is GroupFaqItem => item !== null);
}

/** Só http(s): o link vai para `href` e um `javascript:` salvo no painel viraria XSS. */
export function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    return new URL(trimmed).toString();
  } catch {
    return null;
  }
}

/**
 * Primeira imagem `![alt](url)` do conteúdo da página: vira o og:image, para o
 * link compartilhado no WhatsApp sair com a ilustração da página.
 */
export function firstContentImage(content: string | null | undefined): string | null {
  const match = /!\[[^\]]*\]\(\s*([^)\s]+)/.exec(content ?? '');
  return safeExternalUrl(match?.[1]);
}

/**
 * Link do botão "Entrar no grupo": o Link Inteligente da página, senão o link
 * global do site. Nunca `#`: botão que não leva a lugar nenhum perde o lead.
 */
export function resolveJoinUrl(
  page: Pick<WhatsappGroupPageData, 'join_url'> | null | undefined,
  globalUrl: string | null | undefined
): string {
  return safeExternalUrl(page?.join_url) ?? safeExternalUrl(globalUrl) ?? DEFAULT_JOIN_URL;
}

/** Canal do Telegram: só `https://t.me/<nome>`. Qualquer outro endereço não vira botão nem destino do /entrar. */
export function safeTelegramUrl(value: string | null | undefined): string | null {
  const url = safeExternalUrl(value);
  if (!url) return null;
  const { protocol, hostname, pathname } = new URL(url);
  if (protocol !== 'https:' || hostname !== 't.me' || !/^\/[A-Za-z0-9_]{4,32}\/?$/.test(pathname)) return null;
  return url;
}

export type JoinChannel = 'whatsapp' | 'telegram';

/** Destino do /entrar: o canal do Telegram quando pedido e cadastrado na página; senão o link do WhatsApp. */
export function resolveJoinDestination(
  page: Pick<WhatsappGroupPageData, 'join_url' | 'telegram_url'> | null | undefined,
  globalUrl: string | null | undefined,
  channel: JoinChannel
): string {
  const telegram = channel === 'telegram' ? safeTelegramUrl(page?.telegram_url) : null;
  return telegram ?? resolveJoinUrl(page, globalUrl);
}

/** Página de grupo de nicho: tem nome de grupo ou assuntos próprios. */
export function isNichePage(page: Pick<WhatsappGroupPageData, 'group_name' | 'topics'> | null | undefined): boolean {
  return Boolean(page?.group_name?.trim() || page?.topics?.trim());
}

/**
 * Fatos do grupo que valem nesta página. Grupo de nicho troca o nome e o que
 * chega; "ofertas por dia" é do grupo geral e sai, para não prometer volume
 * que o nicho não tem.
 */
export function groupInfoForPage(
  info: WhatsappGroupInfo,
  page: Pick<WhatsappGroupPageData, 'group_name' | 'topics' | 'offer_volume'> | null | undefined
): WhatsappGroupInfo {
  if (!isNichePage(page)) return info;
  return {
    ...info,
    group_name: page?.group_name?.trim() || info.group_name,
    stores: page?.topics?.trim() || info.stores,
    offers_per_day: '',
    volume: page?.offer_volume?.trim() || '',
  };
}

/** Fato "quantas ofertas" para listas: o do grupo geral ou o volume do nicho. */
export function groupVolumeFact(info: WhatsappGroupInfo): string | null {
  if (info.offers_per_day) return `${info.offers_per_day} ofertas por dia`;
  return info.volume || null;
}

/** Rótulo do fato "lojas": no nicho, o que chega é assunto, não loja. */
export function groupTopicsLabel(page: Pick<WhatsappGroupPageData, 'group_name' | 'topics'> | null | undefined): string {
  return isNichePage(page) ? 'Ofertas de' : 'Lojas';
}

/** Título da chamada do grupo: no nicho, o assunto dele; fora, o texto da página. */
export function groupCtaTitle(
  page: Pick<WhatsappGroupPageData, 'group_name' | 'topics'> | null | undefined,
  info: WhatsappGroupInfo,
  fallback: string
): string {
  return isNichePage(page) ? `Receba ofertas de ${info.stores} no WhatsApp` : fallback;
}

/**
 * Grupo de nicho de uma lista de cupons: a categoria mais frequente decide
 * (`coupon_categories.group_slug`, editável no painel). Sem nicho = null.
 */
export function nicheGroupSlug(
  coupons: Array<{ category: string | null }>,
  categories: Array<{ name: string; group_slug?: string | null }>
): string | null {
  const counts = new Map<string, number>();
  for (const coupon of coupons) {
    if (coupon.category) counts.set(coupon.category, (counts.get(coupon.category) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!top) return null;
  return categories.find(category => category.name === top)?.group_slug?.trim() || null;
}

/**
 * Página do grupo para uma loja: a ligada a ela no painel; senão a do nicho
 * dos cupons dela; senão a principal.
 */
export function groupPageForStore<T extends Pick<WhatsappGroupPageData, 'slug' | 'store_slug'>>(
  pages: T[],
  storeSlug: string,
  nicheSlug: string | null = null
): T | null {
  return (
    pages.find(page => page.store_slug === storeSlug) ??
    (nicheSlug ? pages.find(page => page.slug === nicheSlug) : undefined) ??
    pages.find(page => page.slug === GROUP_HUB_SLUG) ??
    null
  );
}

/** Página do grupo de um nicho (categoria); sem nicho publicado, a principal. */
export function groupPageForNiche<T extends Pick<WhatsappGroupPageData, 'slug'>>(
  pages: T[],
  nicheSlug: string | null | undefined
): T | null {
  return (
    (nicheSlug ? pages.find(page => page.slug === nicheSlug) : undefined) ??
    pages.find(page => page.slug === GROUP_HUB_SLUG) ??
    null
  );
}

/** Frase de resumo com os fatos do grupo — é o trecho que a IA tende a citar. */
export function groupFactsSentence(info: WhatsappGroupInfo): string {
  const parts = [
    `${info.group_name}: grátis`,
    info.offers_per_day ? `${info.offers_per_day} ofertas por dia de ${info.stores}` : `ofertas de ${info.stores}`,
    ...(!info.offers_per_day && info.volume ? [info.volume] : []),
  ];
  if (info.admins_only) parts.push('só os administradores postam');
  return `${parts.join(', ')}.`;
}
