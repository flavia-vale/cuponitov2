// Perfis oficiais da marca (sameAs da Organization no JSON-LD). Os de sempre ficam no código;
// a Flávia acrescenta os novos no painel (SEO & Config → site_settings `social_profiles`).
// Sem imports de propósito: o prerender (Edge) e o React usam esta mesma função.

export const SOCIAL_PROFILES_KEY = 'social_profiles';

/**
 * Empresa dona da marca (CNPJ aberto em 14/12/2026): o Cuponito e o Espelha
 * Grupos são marcas da FV TECH LTDA. Fonte única para rodapé (React e
 * prerender), JSON-LD e termos. O logradouro do cartão é o endereço fiscal da
 * contabilidade; no site sai só a cidade.
 */
export const LEGAL_ENTITY = {
  razaoSocial: 'FV TECH LTDA',
  nomeFantasia: 'FV TECH',
  cnpj: '70.625.447/0001-31',
  cidade: 'Belo Horizonte',
  uf: 'MG',
} as const;

export const LEGAL_LINE = `Cuponito é uma marca da ${LEGAL_ENTITY.razaoSocial} · CNPJ ${LEGAL_ENTITY.cnpj} · ${LEGAL_ENTITY.cidade}/${LEGAL_ENTITY.uf}`;

/** Campos de empresa do JSON-LD da Organization (React e prerender usam os mesmos). */
export const LEGAL_ORGANIZATION_FIELDS = {
  legalName: LEGAL_ENTITY.razaoSocial,
  taxID: LEGAL_ENTITY.cnpj,
  address: {
    '@type': 'PostalAddress',
    addressLocality: LEGAL_ENTITY.cidade,
    addressRegion: LEGAL_ENTITY.uf,
    addressCountry: 'BR',
  },
  parentOrganization: {
    '@type': 'Organization',
    name: LEGAL_ENTITY.nomeFantasia,
    legalName: LEGAL_ENTITY.razaoSocial,
    taxID: LEGAL_ENTITY.cnpj,
  },
};

/** Só https com host (sem javascript:, http: ou texto solto). */
export function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Lê o valor salvo (`{ urls: string[] }`); qualquer outra forma vira lista vazia. */
export function socialProfileUrls(value: unknown): string[] {
  const urls = (value as { urls?: unknown } | null)?.urls;
  return Array.isArray(urls) ? urls.filter(isHttpsUrl).map(url => url.trim()) : [];
}

/** sameAs final: os de sempre primeiro, depois os do painel (só https), sem repetir. */
export function organizationSameAs(settingsUrls: unknown, defaults: readonly string[]): string[] {
  const extra = Array.isArray(settingsUrls) ? settingsUrls.filter(isHttpsUrl).map(url => url.trim()) : [];
  return [...new Set([...defaults, ...extra])];
}
