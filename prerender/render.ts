import { GROUP_PAGE_OFFERS, groupOffersHeading, newestOfferDate, offersHeading, OFFERS_BEFORE_GROUP } from '../src/lib/offerRanking';
import { storeOffersHeading } from '../src/lib/storeOffers';
import { escapeHtml, markdownToHtml, markdownToPlainText } from './markdown';
import { couponSeal, couponSealLabel } from '../src/lib/couponTrust';
import { LEGAL_LINE, organizationSameAs } from '../src/lib/organization';
import { relatedPosts } from '../src/lib/relatedPosts';
import {
  ABOUT_META_DESCRIPTION,
  absoluteUrl,
  BLOG_META_DESCRIPTION,
  categoryHeading,
  categoryMetaDescription,
  COUPONS_META_DESCRIPTION,
  groupMetaDescription,
  postMetaDescription,
  storeDisplayName,
  storeMetaDescription,
  storePageTitle,
} from '../src/lib/seo';
import { isGenericStoreName } from '../src/lib/liveStores';
import {
  CUPONITO_ORGANIZATION,
  DEFAULT_OG_IMAGE,
  FLAVIA_VALE_PERSON,
  SITE_URL,
  breadcrumb,
  getSocialProfiles,
  formatDatePtBr,
  renderHead,
  type HeadMeta,
} from './html';
import type {
  PrerenderAuthor,
  PrerenderCategory,
  PrerenderCoupon,
  PrerenderPost,
  PrerenderPostSummary,
  PrerenderStore,
} from './data';
import {
  contactMailto,
  contactEmail,
  aboutResponsibleName,
  aboutResponsibleText,
  aboutResponsibleTitle,
  contactParagraphs,
  faqs,
  howItWorksClosing,
  howItWorksIntro,
  howItWorksSteps,
  institutionalMeta,
  termsIntro,
  termsSections,
} from '../src/pages/institutional/content';
import {
  DIRECTORY_PATH,
  GROUP_BASE_PATH,
  GROUP_HUB_SLUG,
  firstContentImage,
  GROUP_DOES_NOT,
  GROUP_DOES_NOT_TITLE,
  GROUP_TRUST_FACTS,
  TRUST_POST_PATH,
  seasonCountdown,
  type DirectorySection,
  type GroupOfferStats,
  DIRECTORY_SORT_NOTE,
  applyOfferStats,
  groupCtaTitle,
  groupFactsSentence,
  groupTopicsLabel,
  isDirectoryPage,
  isNichePage,
  isInSeason,
  isOffersPage,
  groupPagePath,
  pagePath,
  parseGroupFaq,
  safeExternalUrl,
  type WhatsappGroupInfo,
  type WhatsappGroupPageData,
} from '../src/lib/whatsappGroup';
import { FLAVIA_VALE_LINKEDIN, authorPersonSchema, authorProfileUrl } from '../src/lib/authors';
import { buildCouponClickHref } from '../src/lib/couponClickTracking';
import { buildOfferClickHref } from '../src/lib/offerClickTracking';
import { rowOfferTitle, validOldPrice, type HomeOfferRow } from '../src/lib/homeOfferRows';
import { buildJoinTrackingHref } from '../src/lib/groupJoinTracking';
import { DEFAULT_CHANNEL_URL } from '../src/lib/whatsappGroup';
import { ACHADINHOS_PATH, formatOfferText, newestDate, offerButtonLabel, offerTime, offerWhen, storeLabel, todayLabel, type GroupOffer } from '../src/lib/groupOfferFeed';

export interface FeaturedPost {
  title: string;
  slug: string;
}

export interface RenderedPage {
  head: string;
  body: string;
}

export interface ChromeLinks {
  stores: PrerenderStore[];
  posts: FeaturedPost[];
}

/** Navegação e rodapé em `<a href>` reais: link que só existe depois do JavaScript não conta. */
function chrome(
  inner: string,
  breadcrumbTrail: Array<{ name: string; url: string }>,
  links: ChromeLinks
): string {
  const { stores, posts } = links;
  const trail = breadcrumbTrail
    .map((item, index) =>
      index === breadcrumbTrail.length - 1
        ? `<span>${escapeHtml(item.name)}</span>`
        : `<a href="${item.url}">${escapeHtml(item.name)}</a> › `
    )
    .join('');

  const storeLinks = stores
    .map(store => `<li><a href="${SITE_URL}/desconto/${store.slug}">Cupom ${escapeHtml(store.name)}</a></li>`)
    .join('');

  // Sem isto o post fica órfão no HTML do servidor: nenhuma página apontaria
  // para ele sem JavaScript, e o crawler não o descobre.
  const postLinks = posts
    .map(post => `<li><a href="${SITE_URL}/blog/${post.slug}">${escapeHtml(post.title)}</a></li>`)
    .join('');

  return `
    <div class="pr">
      <header>
        <a href="${SITE_URL}/">Cuponito</a>
        <nav>
          <a href="${SITE_URL}/cupons">Cupons</a>
          <a href="${SITE_URL}/lojas">Lojas</a>
          <a href="${SITE_URL}/blog">Blog</a>
          <a href="${SITE_URL}${GROUP_BASE_PATH}">Grupo no WhatsApp</a>
          <a href="${SITE_URL}${DIRECTORY_PATH}">Grupos de promoção</a>
          <a href="${SITE_URL}${ACHADINHOS_PATH}">Achadinhos de hoje</a>
          <a href="${SITE_URL}/quem-somos">Quem somos</a>
        </nav>
        <nav aria-label="Trilha de navegação">${trail}</nav>
      </header>
      ${inner}
      <footer>
        ${storeLinks ? `<nav aria-label="Lojas em destaque"><ul>${storeLinks}</ul></nav>` : ''}
        ${postLinks ? `<nav aria-label="Guias do Cuponito"><ul>${postLinks}</ul></nav>` : ''}
        <nav>
          <a href="${SITE_URL}/como-funciona">Como funciona</a>
          <a href="${SITE_URL}/perguntas-frequentes">Perguntas frequentes</a>
          <a href="${SITE_URL}/termos-de-uso">Termos de uso</a>
          <a href="${SITE_URL}/fale-conosco">Fale conosco</a>
        </nav>
        <p>${LEGAL_LINE}</p>
      </footer>
    </div>`;
}

function parseExtraSchema(raw: unknown): unknown[] {
  if (!raw) return [];
  const value = typeof raw === 'string' ? safeJsonParse(raw) : raw;
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ── Post do blog ─────────────────────────────────────────────────────────────

/** Assinatura visível (EEAT): nome com link para o perfil público, cargo e datas. */
function authorByline(author: PrerenderAuthor | null): string {
  if (!author) return 'Por Equipe Cuponito';
  const url = authorProfileUrl(author);
  const name = url
    ? `<a href="${escapeHtml(url)}" rel="author noopener">${escapeHtml(author.name)}</a>`
    : escapeHtml(author.name);
  return `Por ${name}${author.job_title ? `, ${escapeHtml(author.job_title)}` : ''}`;
}

/** Caixa "sobre a autora" no fim do conteúdo: quem escreveu e onde verificar. */
function authorBox(author: PrerenderAuthor | null): string {
  if (!author) return '';
  const url = authorProfileUrl(author);
  return `
          <aside aria-label="Sobre a autora">
            <h2>Sobre a autora</h2>
            ${safeExternalUrl(author.avatar_url) ? `<img src="${escapeHtml(safeExternalUrl(author.avatar_url)!)}" alt="Foto de ${escapeHtml(author.name)}" width="96" height="96" loading="lazy" />` : ''}
            <p><strong>${escapeHtml(author.name)}</strong>${author.job_title ? ` · ${escapeHtml(author.job_title)}` : ''}</p>
            ${author.bio ? `<p>${escapeHtml(author.bio)}</p>` : ''}
            ${url ? `<p><a href="${escapeHtml(url)}" rel="author noopener">Perfil no LinkedIn</a></p>` : ''}
          </aside>`;
}

export function renderBlogPost(
  post: PrerenderPost,
  author: PrerenderAuthor | null,
  links: ChromeLinks,
  groupCta?: StoreGroupCta,
  /** Todos os posts publicados (do mais novo ao mais antigo), para o bloco "Continue economizando". */
  allPosts: Array<Pick<PrerenderPost, 'title' | 'slug'>> = []
): RenderedPage {
  const canonical = `${SITE_URL}/blog/${post.slug}`;
  // Capa salva como `/arquivo.png`: robô e rede social precisam do endereço completo.
  const coverImage = absoluteUrl(post.cover_image);
  const related = relatedPosts(allPosts, post.slug);
  const publishedIso = post.published_at || post.created_at || null;
  const modifiedIso = post.updated_at || publishedIso;
  const description =
    postMetaDescription(post) || markdownToPlainText(post.content || '');

  const meta: HeadMeta = {
    title: post.meta_title || `${post.title} | Blog Cuponito`,
    description,
    canonical,
    ogType: 'article',
    ogImage: coverImage ?? DEFAULT_OG_IMAGE,
    publishedTime: publishedIso,
    modifiedTime: modifiedIso,
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${canonical}#article`,
        headline: post.title,
        description,
        inLanguage: 'pt-BR',
        url: canonical,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        datePublished: publishedIso,
        dateModified: modifiedIso,
        author: authorPersonSchema(author),
        publisher: CUPONITO_ORGANIZATION,
        ...(coverImage ? { image: coverImage } : {}),
      },
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
        { name: post.title, url: canonical },
      ]),
    ],
  };

  const publishedLabel = formatDatePtBr(publishedIso);
  const modifiedLabel = formatDatePtBr(modifiedIso);

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(post.title)}</h1>
          <p>
            ${authorByline(author)}
            ${publishedIso ? `· Publicado em <time datetime="${escapeHtml(publishedIso)}">${publishedLabel}</time>` : ''}
            ${modifiedIso ? `· Atualizado em <time datetime="${escapeHtml(modifiedIso)}">${modifiedLabel}</time>` : ''}
          </p>
          ${post.excerpt ? `<p>${escapeHtml(post.excerpt)}</p>` : ''}
          ${post.cover_image ? `<img src="${escapeHtml(post.cover_image)}" alt="${escapeHtml(post.title)}" />` : ''}
          ${markdownToHtml(post.content || '', { demoteHeadings: 1 })}
          ${groupCta ? groupCtaSection('Cupons em tempo real no WhatsApp', groupCta) : ''}
          ${authorBox(author)}
          ${
            related.length > 0
              ? `<h2>Continue economizando</h2><ul>${related
                  .map(other => `<li><a href="${SITE_URL}/blog/${escapeHtml(other.slug)}">${escapeHtml(other.title)}</a></li>`)
                  .join('')}</ul>`
              : ''
          }
        </article>
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Blog', url: `${SITE_URL}/blog` },
      { name: post.title, url: canonical },
    ],
    // o próprio post nunca se autolinka no rodapé
    { ...links, posts: links.posts.filter(other => other.slug !== post.slug) }
  );

  return {
    head: renderHead(meta, [articleSchema, ...parseExtraSchema(post.schema_json)]),
    body,
  };
}

// ── Página de loja ───────────────────────────────────────────────────────────

const DATE_LIKE = /^\s*\d{1,2}\/\d{1,2}\/\d{2,4}\s*$/;

function sameText(a?: string | null, b?: string | null): boolean {
  return (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase();
}

/**
 * Cada cupom sai com o link medido do /ir, como no React: sem ele, quem toca antes de o
 * JavaScript carregar não tem onde clicar (nenhuma página de loja tinha link para a loja).
 */
function couponListItems(coupons: PrerenderCoupon[], click: { origin: string; pagePath: string }, withStore = false): string {
  return coupons
    .map(coupon => {
      // Muitos cupons vêm do feed com a descrição igual ao título e com
      // `expiry_text` ora data, ora texto de desconto. Repetir a mesma frase e
      // largar uma data sem rótulo deixa a lista ilegível para gente e para IA.
      const expiry = coupon.expiry_text?.trim();
      // Mesmo selo do React (src/lib/couponTrust.ts): só o que o banco sabe, nunca um selo fixo.
      const seal = couponSealLabel(couponSeal(coupon));
      const href = coupon.link ? buildCouponClickHref({ couponId: coupon.id, ...click }) : null;
      const parts = [
        `<strong>${escapeHtml(coupon.title)}</strong>`,
        withStore && coupon.store ? `<span>${escapeHtml(coupon.store)}</span>` : '',
        coupon.discount && !sameText(coupon.discount, coupon.title)
          ? `<span>${escapeHtml(coupon.discount)}</span>`
          : '',
        coupon.code ? `<span>Código: <code>${escapeHtml(coupon.code)}</code></span>` : '',
        coupon.description && !sameText(coupon.description, coupon.title)
          ? `<span>${escapeHtml(coupon.description)}</span>`
          : '',
        expiry
          ? DATE_LIKE.test(expiry)
            ? `<span>Válido até ${escapeHtml(expiry)}</span>`
            : `<span>${escapeHtml(expiry)}</span>`
          : '',
        seal ? `<span>${escapeHtml(seal)}</span>` : '',
        href ? `<a href="${escapeHtml(href)}" rel="sponsored nofollow noopener">Aproveitar oferta</a>` : '',
      ].filter(Boolean);
      return `<li>${parts.join(' — ')}</li>`;
    })
    .join('');
}

function couponOfferList(listName: string, coupons: PrerenderCoupon[]) {
  return {
    '@type': 'ItemList',
    name: listName,
    itemListElement: coupons.map((coupon, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Offer',
        name: `${coupon.title}${coupon.code ? ` — Código: ${coupon.code}` : ''}`,
        ...(coupon.link ? { url: coupon.link } : {}),
        priceCurrency: 'BRL',
        price: '0',
        availability: 'https://schema.org/InStock',
        ...(coupon.expiry ? { validThrough: coupon.expiry } : {}),
        seller: { '@type': 'Organization', name: coupon.store || 'Cuponito' },
      },
    })),
  };
}

export interface StoreGroupCta {
  /** Página do grupo que vale aqui (nicho ou principal). */
  page: Pick<WhatsappGroupPageData, 'slug' | 'group_name' | 'topics' | 'page_type'> | null;
  joinUrl: string | null;
  /** Fatos já ajustados ao grupo da página (`groupInfoForPage`). */
  info: WhatsappGroupInfo;
  /** "Como funciona o grupo": padrão é a página do grupo; página só de link (despublicada) aponta para o hub. */
  learnMoreUrl?: string;
}

/** Chamada para o grupo logo abaixo da descrição (antes da lista, como no React). */
function groupCtaSection(fallbackTitle: string, cta: StoreGroupCta): string {
  const pageUrl = `${SITE_URL}${cta.learnMoreUrl ?? (cta.page ? pagePath(cta.page) : groupPagePath(GROUP_HUB_SLUG))}`;
  const join = cta.joinUrl
    ? `<a class="cta" href="${escapeHtml(cta.joinUrl)}" rel="nofollow noopener">Entrar no grupo grátis</a>`
    : '';
  return `
          <h2>${escapeHtml(groupCtaTitle(cta.page, cta.info, fallbackTitle))}</h2>
          <p>${escapeHtml(groupFactsSentence(cta.info))}</p>
          ${join}
          <p class="cta-alt"><a href="${pageUrl}">Como funciona o grupo de ofertas</a></p>`;
}

export function renderStorePage(
  store: PrerenderStore,
  coupons: PrerenderCoupon[],
  links: ChromeLinks,
  groupCta?: StoreGroupCta,
  /** Slug da loja principal quando esta é duplicata (UUID no slug) e a principal existe. */
  canonicalSlug?: string,
  /** Ofertas da loja que saíram nos grupos (vazio = bloco não aparece). */
  offers: GroupOffer[] = [],
  /** Outras lojas com cupom (`neighborStores`): é o que tira as lojas de só receberem link de /lojas. */
  otherStores: PrerenderStore[] = []
): RenderedPage {
  const canonical = `${SITE_URL}/desconto/${canonicalSlug ?? store.slug}`;
  const name = storeDisplayName(store.name);
  const description = storeMetaDescription(store);

  // dateModified = cupom mais recente da loja
  const latestUpdate = coupons.reduce<string | null>((acc, coupon) => {
    if (!coupon.updated_at) return acc;
    if (!acc || coupon.updated_at > acc) return coupon.updated_at;
    return acc;
  }, null);

  const meta: HeadMeta = {
    title: storePageTitle(store.name, coupons),
    description,
    canonical,
    ogImage: store.logo_url || DEFAULT_OG_IMAGE,
    modifiedTime: latestUpdate,
    // Loja sem cupom ativo é página fina: continua no ar, mas fora do índice (e do sitemap).
    // O Google deixou 75 páginas assim em "Detectada, mas não indexada" (09/11).
    ...(coupons.length === 0 || isGenericStoreName(store.name) ? { robots: 'noindex, follow' } : {}),
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: `Cupons de Desconto ${name}`,
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(latestUpdate ? { dateModified: latestUpdate } : {}),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Lojas', url: `${SITE_URL}/lojas` },
        { name: `Cupons de Desconto ${name}`, url: canonical },
      ]),
      ...(coupons.length > 0 ? [couponOfferList(`Cupons de Desconto ${name}`, coupons)] : []),
    ],
  };

  const body = chrome(
    `
      <main>
        <article>
          <h1>Cupom de Desconto ${escapeHtml(name)}</h1>
          ${latestUpdate ? `<p>Atualizado em <time datetime="${escapeHtml(latestUpdate)}">${formatDatePtBr(latestUpdate)}</time></p>` : ''}
          <p>${escapeHtml(description)}</p>
          ${groupCta ? groupCtaSection(`Receba os cupons da ${name} no WhatsApp`, groupCta) : ''}
          ${
            coupons.length > 0
              ? `<h2>Cupons ${escapeHtml(name)} ativos</h2><ul>${couponListItems(coupons, { origin: 'html_store', pagePath: `/desconto/${store.slug}` })}</ul>`
              : `<p>Não há cupons ativos da ${escapeHtml(name)} neste momento. Veja <a href="${SITE_URL}/cupons">todos os cupons</a> ou <a href="${SITE_URL}/lojas">as outras lojas</a>.</p>`
          }
          ${
            offers.length > 0
              ? `<h2>${escapeHtml(storeOffersHeading(name))}</h2><ul>${offerListItems(offers, { groupSlug: null, origin: 'html_store_offer', pagePath: `/desconto/${store.slug}` })}</ul>`
              : ''
          }
          ${otherStores.length > 0 ? `<h2>Cupons de outras lojas</h2><ul>${storeListItems(otherStores)}</ul>` : ''}
        </article>
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Lojas', url: `${SITE_URL}/lojas` },
      { name, url: canonical },
    ],
    // As lojas já saem no corpo; repetir no rodapé é ruído.
    { ...links, stores: otherStores.length > 0 ? [] : links.stores.filter(other => other.slug !== store.slug).slice(0, 6) }
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Página do grupo de ofertas no WhatsApp ──────────────────────────────────
//
// Formato de quem a busca e a Visão geral de IA já citam (Pechinchou, Promobit):
// fatos do grupo nas primeiras linhas, botão de entrar, passo a passo,
// "é confiável?" e perguntas frequentes em FAQPage.

export interface GroupPageContext {
  info: WhatsappGroupInfo;
  joinUrl: string | null;
  /** Botão "Prefere Telegram?" (passa pelo /entrar); só quando a página tem canal do Telegram. */
  telegramJoinUrl?: string | null;
  /** Demais páginas do grupo publicadas, para linkar entre si. */
  siblings: Array<Pick<WhatsappGroupPageData, 'slug' | 'h1' | 'page_type'>>;
  /** Quem mantém o grupo e assina a página (EEAT). */
  author: PrerenderAuthor | null;
  /** Últimas ofertas reais do grupo (vazio = bloco não aparece). */
  offers?: GroupOffer[];
}

/**
 * Data do painel (ex.: Black Friday) como fato com data absoluta: o HTML fica em cache,
 * então "faltam N dias" ficaria velho; a contagem em dias é só no React.
 */
function seasonDateFact(info: WhatsappGroupInfo): string {
  const countdown = seasonCountdown(info);
  return countdown
    ? `<li><strong>${escapeHtml(countdown.label)}:</strong> <time datetime="${escapeHtml(info.countdown_date ?? '')}">${escapeHtml(countdown.dateText)}</time></li>`
    : '';
}

/** Alternativa ao WhatsApp: botão azul do canal do Telegram, com as mesmas ofertas. */
function telegramLink(href: string | null | undefined): string {
  return href
    ? `<a class="cta cta-telegram" href="${escapeHtml(href)}" rel="nofollow noopener">Prefere Telegram?</a>`
    : '';
}

/**
 * Lista de ofertas reais do grupo: foto, nome do produto, preço "de → por", loja, horário e o
 * link da loja. Mesmo conteúdo do React (`GroupOfferList`).
 */
function offerListItems(offers: GroupOffer[], click: { groupSlug: string | null; origin: string; pagePath: string }): string {
  return offers
    .map(offer => {
      const time = offerWhen(offer.sentAt);
      const shown = formatOfferText(offer.text);
      const image = offer.image
        ? `<img src="${escapeHtml(offer.image)}" alt="${escapeHtml(shown.title)}" width="112" height="112" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="width:80px;height:80px;object-fit:contain;float:left;margin:0 12px 8px 0"> `
        : '';
      const price = shown.price
        ? ` — ${shown.oldPrice ? `de <s>${escapeHtml(shown.oldPrice)}</s> ` : ''}por <strong>${escapeHtml(shown.price)}</strong>${
            shown.priceNote ? ` ${escapeHtml(shown.priceNote)}` : ''
          }`
        : '';
      const details = shown.details ? ` · ${escapeHtml(shown.details)}` : '';
      return `<li style="overflow:hidden">${image}<strong>${escapeHtml(storeLabel(offer.store, offer.text))}</strong>${
        time ? ` · <time datetime="${escapeHtml(offer.sentAt ?? '')}">${time}</time>` : ''
      } — <strong>${escapeHtml(shown.title)}</strong>${price}${details} <a href="${escapeHtml(buildOfferClickHref({ link: offer.link, ...click }) ?? offer.link)}" rel="sponsored nofollow noopener">${escapeHtml(offerButtonLabel(offer.store, offer.text))}</a></li>`;
    })
    .join('');
}

export function renderGroupPage(
  page: WhatsappGroupPageData,
  context: GroupPageContext,
  links: ChromeLinks
): RenderedPage {
  const path = groupPagePath(page.slug);
  const canonical = `${SITE_URL}${path}`;
  const isHub = page.slug === GROUP_HUB_SLUG;
  const faq = parseGroupFaq(page.faq);
  const { info, joinUrl } = context;

  const meta: HeadMeta = {
    title: page.title,
    description: groupMetaDescription(page.meta_description),
    canonical,
    modifiedTime: page.updated_at,
    ogImage: firstContentImage(page.content) ?? undefined,
  };

  const trail = [
    { name: 'Página Inicial', url: `${SITE_URL}/` },
    ...(isHub ? [] : [{ name: 'Grupo no WhatsApp', url: `${SITE_URL}${GROUP_BASE_PATH}` }]),
    { name: page.h1, url: canonical },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#page`,
        name: page.h1,
        description: page.meta_description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(page.updated_at ? { dateModified: page.updated_at } : {}),
        ...(context.author ? { author: authorPersonSchema(context.author) } : {}),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb(trail),
      ...(faq.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: faq.map(item => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };

  const facts = [
    `<li><strong>Grupo:</strong> ${escapeHtml(info.group_name)}</li>`,
    `<li><strong>Preço:</strong> grátis</li>`,
    info.offers_per_day
      ? `<li><strong>Ofertas por dia:</strong> ${escapeHtml(info.offers_per_day)}</li>`
      : info.volume
        ? `<li><strong>Quantas ofertas:</strong> ${escapeHtml(info.volume)}</li>`
        : '',
    `<li><strong>${groupTopicsLabel(page)}:</strong> ${escapeHtml(info.stores)}</li>`,
    info.admins_only ? `<li><strong>Quem posta:</strong> só os administradores</li>` : '',
    ...GROUP_TRUST_FACTS.map(fact => `<li><strong>${escapeHtml(fact.label)}:</strong> ${escapeHtml(fact.value)}</li>`),
    seasonDateFact(info),
  ].join('');

  const actions = [
    joinUrl ? `<a class="cta" href="${escapeHtml(joinUrl)}" rel="nofollow noopener">Entrar no grupo grátis</a>` : '',
    telegramLink(context.telegramJoinUrl),
    info.channel_url
      ? `<p class="cta-alt"><a href="${escapeHtml(info.channel_url)}" rel="nofollow noopener">Prefere o canal? Seguir o canal do WhatsApp</a></p>`
      : '',
  ].join('');

  const siblings = context.siblings.filter(other => other.slug !== page.slug);
  const siblingLinks = siblings
    .map(other => `<li><a href="${SITE_URL}${pagePath(other)}">${escapeHtml(other.h1)}</a></li>`)
    .join('');

  const faqHtml = faq
    .map(item => `<h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p>`)
    .join('');

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(page.h1)}</h1>
          <p>
            ${context.author ? authorByline(context.author) : ''}
            ${page.updated_at ? `· Atualizado em <time datetime="${escapeHtml(page.updated_at)}">${formatDatePtBr(page.updated_at)}</time>` : ''}
          </p>
          <p>${escapeHtml(page.intro)}</p>
          ${joinUrl ? `<p><a class="cta" href="${escapeHtml(joinUrl)}" rel="nofollow noopener">Entrar no grupo grátis</a></p>` : ''}
          ${
            context.offers && context.offers.length > 0
              ? `<h2>${groupOffersHeading(context.offers.slice(0, GROUP_PAGE_OFFERS))}</h2><ul>${offerListItems(context.offers.slice(0, GROUP_PAGE_OFFERS), { groupSlug: page.join_url ? page.slug : null, origin: 'html_group_page_offer', pagePath: path })}</ul>${
                  // /achadinhos-hoje é o feed do grupo geral: não é "ver todas" de um nicho.
                  isNichePage(page) ? '' : `<p><a href="${SITE_URL}${ACHADINHOS_PATH}">Ver todos os achadinhos de hoje</a></p>`
                }`
              : ''
          }
          <ul>${facts}</ul>
          <h2>${escapeHtml(GROUP_DOES_NOT_TITLE)}</h2>
          <ul>${GROUP_DOES_NOT.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          <p><a href="${SITE_URL}${TRUST_POST_PATH}">Grupo de ofertas é confiável? Veja como conferir</a></p>
          ${actions}
          ${markdownToHtml(page.content || '')}
          ${faqHtml ? `<h2>Perguntas frequentes</h2>${faqHtml}` : ''}
          ${siblingLinks ? `<h2>Outras páginas do grupo</h2><ul>${siblingLinks}</ul>` : ''}
          ${authorBox(context.author)}
        </article>
      </main>`,
    trail.map((item, index) => (index === 0 ? { ...item, name: 'Cuponito' } : item)),
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Página de ofertas do dia por nicho (/ofertas/<slug>) ────────────────────
//
// Mesma tabela das páginas do grupo (`page_type = 'offers'`). A busca do nicho é
// "X em promoção hoje": as ofertas reais do grupo vêm primeiro, filtradas pelos
// termos da página; o texto fixo e o FAQ vêm depois.

export function renderOffersPage(
  page: WhatsappGroupPageData,
  context: GroupPageContext,
  links: ChromeLinks
): RenderedPage {
  const canonical = `${SITE_URL}${pagePath(page)}`;
  const faq = parseGroupFaq(page.faq);
  const offers = context.offers ?? [];
  const { info, joinUrl } = context;
  const newest = newestOfferDate(offers);
  const modified = [newest, page.updated_at].filter((date): date is string => Boolean(date)).sort().pop() ?? null;

  const meta: HeadMeta = {
    title: page.title,
    description: groupMetaDescription(page.meta_description),
    canonical,
    modifiedTime: modified,
    ogImage: firstContentImage(page.content) ?? undefined,
  };

  const trail = [
    { name: 'Página Inicial', url: `${SITE_URL}/` },
    { name: page.h1, url: canonical },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: page.h1,
        description: page.meta_description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(modified ? { dateModified: modified } : {}),
        ...(context.author ? { author: authorPersonSchema(context.author) } : {}),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb(trail),
      ...(offers.length > 0
        ? [
            {
              '@type': 'ItemList',
              name: page.h1,
              numberOfItems: offers.length,
              itemListElement: offers.map((offer, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: formatOfferText(offer.text).title,
                url: offer.link,
              })),
            },
          ]
        : []),
      ...(faq.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: faq.map(item => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };

  const join = joinUrl
    ? `<a class="cta" href="${escapeHtml(joinUrl)}" rel="nofollow noopener">Entrar no grupo grátis</a>${telegramLink(context.telegramJoinUrl)}`
    : '';
  const ctaTitle = escapeHtml(groupCtaTitle(page, info, 'Receba as ofertas no WhatsApp'));

  const siblingLinks = context.siblings
    .filter(other => other.slug !== page.slug)
    .map(other => `<li><a href="${SITE_URL}${pagePath(other)}">${escapeHtml(other.h1)}</a></li>`)
    .join('');

  const faqHtml = faq
    .map(item => `<h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p>`)
    .join('');

  const offerClick = { groupSlug: page.slug, origin: 'html_offers_page_offer', pagePath: pagePath(page) };

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(page.h1)}</h1>
          <p>
            ${context.author ? authorByline(context.author) : ''}
            ${modified ? `· Atualizado em <time datetime="${escapeHtml(modified)}">${formatDatePtBr(modified)}</time>` : ''}
          </p>
          <p>${escapeHtml(page.intro)}</p>
          ${
            offers.length > 0
              ? `<h2>${offersHeading(offers)}</h2><ul>${offerListItems(offers.slice(0, OFFERS_BEFORE_GROUP), offerClick)}</ul>`
              : `<p>As ofertas aparecem aqui assim que saem no grupo. Para receber na hora, entre no grupo.</p>`
          }
          <h2>${ctaTitle}</h2>
          <p>${escapeHtml(groupFactsSentence(info))}</p>
          ${join}
          ${
            offers.length > OFFERS_BEFORE_GROUP
              ? `<h2>Mais ofertas</h2><ul>${offerListItems(offers.slice(OFFERS_BEFORE_GROUP), offerClick)}</ul>`
              : ''
          }
          <p>${GROUP_TRUST_FACTS.map(fact => `${escapeHtml(fact.label)}: ${escapeHtml(fact.value)}.`).join(' ')} ${GROUP_DOES_NOT.map(item => escapeHtml(item)).join(' ')} <a href="${SITE_URL}${TRUST_POST_PATH}">É confiável? Veja como conferir</a></p>
          ${seasonDateFact(info) ? `<ul>${seasonDateFact(info)}</ul>` : ''}
          ${markdownToHtml(page.content || '')}
          ${faqHtml ? `<h2>Perguntas frequentes</h2>${faqHtml}` : ''}
          ${join}
          ${siblingLinks ? `<h2>Veja também</h2><ul>${siblingLinks}</ul>` : ''}
          ${authorBox(context.author)}
        </article>
      </main>`,
    trail.map((item, index) => (index === 0 ? { ...item, name: 'Cuponito' } : item)),
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Diretório de grupos de promoção (/grupos-de-promocao) ───────────────────
//
// Todos os grupos do Cuponito por assunto, num cartão cada: o que chega, quantas
// ofertas, a página do grupo e o botão (pelo /entrar). O texto fixo (critérios,
// como avaliamos) e o FAQ vêm do painel.

export interface DirectoryContext {
  sections: DirectorySection[];
  /** slug → botões já montados (passam pelo /entrar). */
  joinLinks: Record<string, { join: string; telegram: string | null }>;
  author: PrerenderAuthor | null;
  /** slug do grupo → última oferta dele (view group_offers_latest). Vazio = sem a linha. */
  latestOffers?: Record<string, GroupOffer>;
  /** slug do grupo → ofertas dos 7 dias (view group_offer_stats). Vazio = página como antes. */
  stats?: Record<string, GroupOfferStats>;
  now?: Date;
}

/** "última oferta em 11/12" (dia em Brasília, UTC-3 fixo: sem Intl no Edge); sem oferta → ''. */
function lastOfferDay(offer: GroupOffer | undefined): string {
  const time = offer?.sentAt ? Date.parse(offer.sentAt) : NaN;
  if (Number.isNaN(time)) return '';
  const local = new Date(time - 3 * 3_600_000);
  return `última oferta em ${String(local.getUTCDate()).padStart(2, '0')}/${String(local.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** "Última oferta: 14h05 · Bicicleta ergométrica por R$ 489,90" (mesmo texto do React). */
function latestOfferLine(offer: GroupOffer | undefined): string {
  if (!offer) return '';
  const when = offerWhen(offer.sentAt);
  const shown = formatOfferText(offer.text);
  return `<li><strong>Última oferta${when ? ` (${when})` : ''}:</strong> ${escapeHtml(shown.title)}${
    shown.price ? ` por ${escapeHtml(shown.price)}` : ''
  }</li>`;
}

export function renderDirectoryPage(page: WhatsappGroupPageData, context: DirectoryContext, links: ChromeLinks): RenderedPage {
  const canonical = `${SITE_URL}${DIRECTORY_PATH}`;
  const faq = parseGroupFaq(page.faq);
  // Volume medido e ordem por ofertas da semana (mesma função do React); sem medição, igual a antes.
  const { sections, hasStats } = applyOfferStats(context.sections, context.stats ?? {}, context.now);
  const groups = sections.flatMap(section => section.groups);
  // A lista muda quando sai oferta nos grupos: "atualizado em" é a mais recente das duas datas.
  const updatedAt = newestDate(page.updated_at, ...Object.values(context.latestOffers ?? {}).map(offer => offer.sentAt));

  const meta: HeadMeta = {
    title: page.title,
    description: groupMetaDescription(page.meta_description),
    canonical,
    modifiedTime: updatedAt ?? page.updated_at,
    ogImage: firstContentImage(page.content) ?? undefined,
  };

  const trail = [
    { name: 'Página Inicial', url: `${SITE_URL}/` },
    { name: page.h1, url: canonical },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: page.h1,
        description: page.meta_description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(page.updated_at ? { dateModified: updatedAt ?? page.updated_at } : {}),
        ...(context.author ? { author: authorPersonSchema(context.author) } : {}),
        mainEntity: { '@id': `${canonical}#grupos` },
      },
      {
        '@type': 'ItemList',
        '@id': `${canonical}#grupos`,
        name: page.h1,
        numberOfItems: groups.length,
        itemListElement: groups.map((group, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: group.name,
          description: [group.topics, group.volume, lastOfferDay(context.latestOffers?.[group.slug])].filter(Boolean).join(' · '),
          url: group.pagePath ? `${SITE_URL}${group.pagePath}` : `${canonical}#${group.slug}`,
        })),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb(trail),
      ...(faq.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: faq.map(item => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };

  const sectionsHtml = sections
    .map(section => {
      const cards = section.groups
        .map(group => {
          const buttons = context.joinLinks[group.slug];
          const facts = [
            `<li><strong>O que chega:</strong> ${escapeHtml(group.topics)}</li>`,
            // Sem volume informado no painel, a linha sai (antes: "não informado").
            group.volume ? `<li><strong>Quantas ofertas:</strong> ${escapeHtml(group.volume)}</li>` : '',
            latestOfferLine(context.latestOffers?.[group.slug]),
            `<li><strong>Plataforma:</strong> WhatsApp${group.hasTelegram ? ' e Telegram' : ''} · grátis · só os administradores postam</li>`,
          ].join('');
          return `<div id="${escapeHtml(group.slug)}">
            <h3>${escapeHtml(group.name)}</h3>
            <ul>${facts}</ul>
            ${group.pagePath ? `<p><a href="${SITE_URL}${group.pagePath}">Ver a página do ${escapeHtml(group.name)} e as ofertas de hoje</a></p>` : ''}
            ${buttons ? `<a class="cta" href="${escapeHtml(buttons.join)}" rel="nofollow noopener">Entrar no ${escapeHtml(group.name)}</a>` : ''}
            ${buttons?.telegram ? telegramLink(buttons.telegram) : ''}
          </div>`;
        })
        .join('');
      return `<h2>${escapeHtml(section.name)}</h2>${hasStats ? `<p>${DIRECTORY_SORT_NOTE}</p>` : ''}${cards}`;
    })
    .join('');

  const faqHtml = faq.map(item => `<h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p>`).join('');

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(page.h1)}</h1>
          <p>
            ${context.author ? authorByline(context.author) : ''}
            ${updatedAt ? `· Atualizado em <time datetime="${escapeHtml(updatedAt)}">${formatDatePtBr(updatedAt)}</time>` : ''}
          </p>
          <p>${escapeHtml(page.intro)}</p>
          ${sectionsHtml}
          ${markdownToHtml(page.content || '')}
          ${faqHtml ? `<h2>Perguntas frequentes</h2>${faqHtml}` : ''}
          ${authorBox(context.author)}
        </article>
      </main>`,
    trail.map((item, index) => (index === 0 ? { ...item, name: 'Cuponito' } : item)),
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Achadinhos de hoje (ofertas reais do grupo) ─────────────────────────────

export interface AchadinhosContext {
  offers: GroupOffer[];
  info: WhatsappGroupInfo;
  /** Botão "Entrar no grupo" (passa pelo /entrar). */
  joinUrl: string;
  now?: Date;
}

export function renderAchadinhosPage(context: AchadinhosContext, links: ChromeLinks): RenderedPage {
  const canonical = `${SITE_URL}${ACHADINHOS_PATH}`;
  const { offers, info, joinUrl } = context;
  const now = context.now ?? new Date();
  const day = todayLabel(now);
  const newest = offers.find(offer => offer.sentAt)?.sentAt ?? null;
  const h1 = `Achadinhos de hoje, ${day}`;
  const description = `Os achadinhos e ofertas que saíram hoje no grupo de WhatsApp do Cuponito: ${info.stores}. Atualizado ao longo do dia.`;

  const meta: HeadMeta = {
    title: 'Achadinhos de hoje: ofertas do dia | Cuponito',
    description,
    canonical,
    modifiedTime: newest,
    // Sem ofertas (feed desligado ou fora do ar) a página é só um aviso: não indexar.
    ...(offers.length === 0 ? { robots: 'noindex, follow' } : {}),
  };

  const trail = [
    { name: 'Página Inicial', url: `${SITE_URL}/` },
    { name: 'Grupo no WhatsApp', url: `${SITE_URL}${GROUP_BASE_PATH}` },
    { name: 'Achadinhos de hoje', url: canonical },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: h1,
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(newest ? { dateModified: newest } : {}),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb(trail),
      ...(offers.length > 0
        ? [
            {
              '@type': 'ItemList',
              name: h1,
              numberOfItems: offers.length,
              itemListElement: offers.map((offer, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: formatOfferText(offer.text).title,
                url: offer.link,
              })),
            },
          ]
        : []),
    ],
  };

  const join = `<a class="cta" href="${escapeHtml(joinUrl)}" rel="nofollow noopener">Receber os achadinhos no WhatsApp</a>`;

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>${
            newest ? `Última oferta às <time datetime="${escapeHtml(newest)}">${offerTime(newest)}</time>. ` : ''
          }Estas são as ofertas que saíram hoje no ${escapeHtml(info.group_name)}, o grupo de WhatsApp do Cuponito: ${escapeHtml(
            groupFactsSentence(info)
          )}</p>
          ${join}
          ${
            offers.length > 0
              ? `<h2>Ofertas que saíram no grupo</h2><ul>${offerListItems(offers, { groupSlug: null, origin: 'html_achadinhos_offer', pagePath: ACHADINHOS_PATH })}</ul>`
              : `<p>As ofertas de hoje aparecem aqui assim que saem no grupo. Enquanto isso, veja os <a href="${SITE_URL}/cupons">cupons de hoje</a>.</p>`
          }
          <h2>Como aproveitar</h2>
          <p>Toque em "Ver oferta" para abrir o produto no site ou no aplicativo oficial da loja. Preço e estoque mudam rápido: confira o valor final no carrinho. Os links são de afiliado; o Cuponito pode receber uma comissão, sem custo extra para você.</p>
          <p>Quer receber na hora, sem precisar abrir o site? Entre no <a href="${SITE_URL}${GROUP_BASE_PATH}">grupo de ofertas no WhatsApp</a> ou veja as páginas de <a href="${SITE_URL}${GROUP_BASE_PATH}/achadinhos">achadinhos</a>, <a href="${SITE_URL}${GROUP_BASE_PATH}/shopee">Shopee</a> e <a href="${SITE_URL}${GROUP_BASE_PATH}/mercado-livre">Mercado Livre</a>.</p>
          ${join}
        </article>
      </main>`,
    trail.map((item, index) => (index === 0 ? { ...item, name: 'Cuponito' } : item)),
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Página de categoria ──────────────────────────────────────────────────────

export function renderCategoryPage(
  category: PrerenderCategory,
  coupons: PrerenderCoupon[],
  links: ChromeLinks,
  groupCta?: StoreGroupCta
): RenderedPage {
  const canonical = `${SITE_URL}/categoria/${category.slug}`;
  const description = categoryMetaDescription(category);

  const meta: HeadMeta = {
    title: `${categoryHeading(category.name)} | Cuponito`,
    description,
    canonical,
    modifiedTime: category.updated_at,
    // Categoria sem cupom ativo: fora do índice e do sitemap, como a loja vazia.
    ...(coupons.length === 0 ? { robots: 'noindex, follow' } : {}),
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: categoryHeading(category.name),
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      CUPONITO_ORGANIZATION,
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Cupons', url: `${SITE_URL}/cupons` },
        { name: category.name, url: canonical },
      ]),
      ...(coupons.length > 0 ? [couponOfferList(categoryHeading(category.name), coupons)] : []),
    ],
  };

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(categoryHeading(category.name))}</h1>
          <p>${escapeHtml(description)}</p>
          ${groupCta ? groupCtaSection('Receba cupons e achadinhos no WhatsApp', groupCta) : ''}
          ${
            coupons.length > 0
              ? `<ul>${couponListItems(coupons, { origin: 'html_category', pagePath: `/categoria/${category.slug}` })}</ul>`
              : `<p>Nenhum cupom ativo nesta categoria agora. Veja <a href="${SITE_URL}/cupons">todos os cupons</a>.</p>`
          }
        </article>
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Cupons', url: `${SITE_URL}/cupons` },
      { name: category.name, url: canonical },
    ],
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Quem somos ───────────────────────────────────────────────────────────────

export const ABOUT_ESPELHA_GRUPOS_PARAGRAPHS = [
  'O cuponito nasceu de uma frustração muito simples: a gente clicava num cupom, colava no carrinho e… nada. Expirado. Inválido. Já usado.',
  'Então resolvemos criar o que nós gostaríamos de encontrar: um lugar onde os cupons são testados de verdade, atualizados todo dia, e organizados de um jeito que qualquer pessoa consiga usar: sem precisar de tutorial, sem cadastro, sem enrolação.',
  'Somos um time pequeno com uma missão simples: se tem desconto bom no Brasil, o cuponito acha pra você.',
];

export function renderAboutPage(links: ChromeLinks): RenderedPage {
  const canonical = `${SITE_URL}/quem-somos`;
  const description = ABOUT_META_DESCRIPTION;

  const meta: HeadMeta = {
    title: 'Quem somos nós | Cuponito',
    description,
    canonical,
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...CUPONITO_ORGANIZATION,
        description:
          'Cupons de desconto atualizados diariamente para Amazon, Shopee e Mercado Livre.',
        founder: { '@id': FLAVIA_VALE_PERSON['@id'] },
        email: contactEmail,
        sameAs: organizationSameAs(getSocialProfiles(), ['https://espelhagrupos.com.br/quem-somos', DEFAULT_CHANNEL_URL]),
      },
      FLAVIA_VALE_PERSON,
      {
        '@type': 'AboutPage',
        '@id': `${canonical}#page`,
        name: 'Quem somos nós',
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        about: { '@id': `${SITE_URL}/#organization` },
      },
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Quem somos', url: canonical },
      ]),
    ],
  };

  const body = chrome(
    `
      <main>
        <article>
          <h1>Quem somos nós</h1>
          ${ABOUT_ESPELHA_GRUPOS_PARAGRAPHS.map(text => `<p>${escapeHtml(text)}</p>`).join('\n          ')}
          <h2>Cuponito e Espelha Grupos</h2>
          <p>
            O Cuponito é feito pela mesma equipe do
            <a href="https://espelhagrupos.com.br">Espelha Grupos</a>, software web brasileiro
            para afiliadas e admins de grupos de WhatsApp. O Espelha Grupos espelha ofertas de
            grupos e canais de origem para os seus grupos, troca cada link pelo seu código de
            afiliada (Shopee, Mercado Livre, Amazon, Magalu, SHEIN, AliExpress) e publica com
            filas, intervalos e histórico de envios. Teste grátis de 7 dias; Pro R$ 69 por 30 dias.
          </p>
          <h2>${escapeHtml(aboutResponsibleTitle)}</h2>
          <p><a href="${escapeHtml(FLAVIA_VALE_LINKEDIN)}">${escapeHtml(aboutResponsibleName)}</a>, ${escapeHtml(aboutResponsibleText)}</p>
          <p>Contato: <a href="${escapeHtml(contactMailto)}">${escapeHtml(contactEmail)}</a>.</p>
        </article>
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Quem somos', url: canonical },
    ],
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

// ── Institucionais ───────────────────────────────────────────────────────────
//
// Sem prerender, estas rotas respondiam a casca do SPA, que traz o canonical da
// home: o Google tratava a página como cópia da home ("Cópia sem página
// canônica selecionada pelo usuário"). Os textos vêm do mesmo `content.ts` do React.

export type InstitutionalPage = keyof typeof institutionalMeta;

function institutionalBody(page: InstitutionalPage): string {
  const paragraph = (text: string) => `<p>${escapeHtml(text)}</p>`;
  const section = (title: string, text: string) =>
    `<section><h2>${escapeHtml(title)}</h2>${paragraph(text)}</section>`;

  switch (page) {
    case 'howItWorks':
      return [
        paragraph(howItWorksIntro),
        `<ol>${howItWorksSteps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>`,
        ...howItWorksClosing.map(paragraph),
        `<p><a href="${SITE_URL}/cupons">Ver cupons de hoje</a> · <a href="${SITE_URL}/lojas">Ver todas as lojas</a></p>`,
      ].join('\n          ');
    case 'faq':
      return faqs.map(faq => section(faq.question, faq.answer)).join('\n          ');
    case 'contact':
      return [
        ...contactParagraphs.map(paragraph),
        `<p><a href="${escapeHtml(contactMailto)}">Enviar mensagem para contato@cuponito.com.br</a></p>`,
      ].join('\n          ');
    case 'terms':
      return [
        paragraph(termsIntro),
        ...termsSections.map(item => section(item.title, item.content)),
      ].join('\n          ');
  }
}

export function renderInstitutionalPage(page: InstitutionalPage, links: ChromeLinks): RenderedPage {
  const { path, title, description } = institutionalMeta[page];
  const canonical = `${SITE_URL}${path}`;

  const meta: HeadMeta = { title: `${title} | Cuponito`, description, canonical };

  const graph: object[] = [
    {
      '@type': 'WebPage',
      '@id': `${canonical}#page`,
      name: title,
      description,
      url: canonical,
      inLanguage: 'pt-BR',
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    breadcrumb([
      { name: 'Página Inicial', url: `${SITE_URL}/` },
      { name: title, url: canonical },
    ]),
  ];
  if (page === 'faq') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  const body = chrome(
    `
      <main>
        <article>
          <h1>${escapeHtml(title)}</h1>
          ${institutionalBody(page)}
        </article>
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: title, url: canonical },
    ],
    links
  );

  return { head: renderHead(meta, [{ '@context': 'https://schema.org', '@graph': graph }]), body };
}

// ── Home e listagens ─────────────────────────────────────────────────────────
//
// Sem estas rotas no prerender, as páginas de maior autoridade do site (a home
// e os três hubs) respondiam só a casca do SPA: nenhum texto, nenhum link real
// para loja, categoria ou post. Era o furo que sobrava depois de `/blog/:slug`,
// `/desconto/:slug` e `/categoria/:slug`.

function storeListItems(stores: PrerenderStore[]): string {
  return stores
    .map(
      store =>
        `<li><a href="${SITE_URL}/desconto/${store.slug}">Cupom de desconto ${escapeHtml(store.name)}</a></li>`
    )
    .join('');
}

function categoryListItems(categories: PrerenderCategory[]): string {
  return categories
    .map(
      category =>
        `<li><a href="${SITE_URL}/categoria/${category.slug}">${escapeHtml(categoryHeading(category.name))}</a></li>`
    )
    .join('');
}

function postListItems(posts: PrerenderPostSummary[]): string {
  return posts
    .map(post => {
      const date = formatDatePtBr(post.published_at);
      return `<li>
            <a href="${SITE_URL}/blog/${post.slug}">${escapeHtml(post.title)}</a>
            ${post.published_at ? `<time datetime="${escapeHtml(post.published_at)}">${date}</time>` : ''}
            ${post.excerpt ? `<p>${escapeHtml(post.excerpt)}</p>` : ''}
          </li>`;
    })
    .join('');
}

function latestUpdate(rows: Array<{ updated_at?: string | null }>): string | null {
  return rows.reduce<string | null>((acc, row) => {
    if (!row.updated_at) return acc;
    return !acc || row.updated_at > acc ? row.updated_at : acc;
  }, null);
}

/**
 * Faixas de ofertas por assunto da home: título, "Ver todas" e as ofertas de cada grupo de
 * nicho. Mesmo conteúdo do React (`HomeOfferRows`).
 */
function homeOfferRowsHtml(rows: HomeOfferRow[]): string {
  const item = (offer: GroupOffer, slug: string) => {
    const shown = formatOfferText(offer.text);
    const title = rowOfferTitle(offer.text);
    const href = buildOfferClickHref({ link: offer.link, groupSlug: slug, origin: `html_home_row_${slug}`, pagePath: '/' }) ?? offer.link;
    return `<li style="overflow:hidden">${
      offer.image
        ? `<img src="${escapeHtml(offer.image)}" alt="${escapeHtml(title)}" width="160" height="160" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="width:80px;height:80px;object-fit:contain;float:left;margin:0 12px 8px 0"> `
        : ''
    }<strong>${escapeHtml(storeLabel(offer.store))}</strong> — <strong>${escapeHtml(title)}</strong> — ${
      validOldPrice(shown.oldPrice, shown.price) ? `de <s>${escapeHtml(shown.oldPrice ?? '')}</s> ` : ''
    }por <strong>${escapeHtml(shown.price ?? '')}</strong> <a href="${escapeHtml(href)}" rel="sponsored nofollow noopener">Ver oferta</a></li>`;
  };
  return rows
    .map(
      row => `<section><h2>${escapeHtml(row.title)}</h2>
        <ul>${row.offers.map(offer => item(offer, row.slug)).join('')}</ul>
        <p><a href="${SITE_URL}${escapeHtml(row.href)}">Ver todas as ofertas</a> · <a href="${escapeHtml(
          buildJoinTrackingHref({ origin: 'html_home_row', groupSlug: row.slug, pagePath: '/' })
        )}" rel="nofollow noopener">Receber no WhatsApp</a></p></section>`
    )
    .join('');
}

export interface HomeData {
  coupons: PrerenderCoupon[];
  stores: PrerenderStore[];
  categories: PrerenderCategory[];
  posts: PrerenderPostSummary[];
  /** Título e descrição do painel (`seo_defaults`), iguais aos do React. Ausente = texto padrão. */
  seo?: { title: string; description: string } | null;
  /** Páginas de ofertas e de grupo publicadas: a home linka todas (é a página mais forte do site). */
  groupPages?: WhatsappGroupPageData[];
  /** Faixas de ofertas por assunto (vazio = a home sai sem elas). */
  offerRows?: HomeOfferRow[];
}

/** "Novembro 2026", como o `getMonthYear` do React (placeholder `{month_year}` do painel). */
function monthYearLabel(now: Date = new Date()): string {
  const month = now.toLocaleDateString('pt-BR', { month: 'long', timeZone: 'America/Sao_Paulo' });
  const year = now.toLocaleDateString('pt-BR', { year: 'numeric', timeZone: 'America/Sao_Paulo' });
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${year}`;
}

export function renderHomePage(data: HomeData): RenderedPage {
  const canonical = `${SITE_URL}/`;
  const monthYear = monthYearLabel();
  const description =
    data.seo?.description.replace('{month_year}', monthYear) ??
    'Encontre cupons de desconto atualizados diariamente para Amazon, Shopee, Mercado Livre e centenas de outras lojas. Economia real e verificada.';
  const updated = latestUpdate(data.coupons);
  const linkItem = (page: WhatsappGroupPageData) =>
    `<li><a href="${SITE_URL}${pagePath(page)}">${escapeHtml(page.h1)}</a></li>`;
  const published = (data.groupPages ?? []).filter(page => !isDirectoryPage(page) && isInSeason(page.slug));
  const offerLinks = published.filter(page => isOffersPage(page)).map(linkItem).join('');
  const groupLinks = published.filter(page => !isOffersPage(page)).map(linkItem).join('');

  const meta: HeadMeta = {
    title: data.seo?.title.replace('{month_year}', monthYear) ?? 'Cuponito - Cupons de Desconto Verificados',
    description,
    canonical,
    modifiedTime: updated,
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Cuponito',
        url: canonical,
        inLanguage: 'pt-BR',
        description,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      { ...CUPONITO_ORGANIZATION, founder: { '@id': FLAVIA_VALE_PERSON['@id'] } },
      breadcrumb([{ name: 'Página Inicial', url: canonical }]),
      ...(data.coupons.length > 0
        ? [couponOfferList('Top Cupons de Desconto', data.coupons.slice(0, 20))]
        : []),
    ],
  };

  const body = chrome(
    `
      <main>
        <h1>Promoções do dia, achadinhos e cupons de desconto</h1>
        <p>${escapeHtml(description)}</p>
        ${updated ? `<p>Última atualização dos cupons: <time datetime="${escapeHtml(updated)}">${formatDatePtBr(updated)}</time></p>` : ''}

        ${offerLinks.length ? `<section><h2>Promoções do dia por produto</h2><ul>${offerLinks}</ul></section>` : ''}
        ${groupLinks.length ? `<section><h2>Grupos de promoção no WhatsApp</h2><ul>${groupLinks}</ul></section>` : ''}
        ${
          data.coupons.length > 0
            ? `<h2>Cupons em destaque</h2><ul>${couponListItems(data.coupons.slice(0, 12), { origin: 'html_home', pagePath: '/' }, true)}</ul>
               <p><a href="${SITE_URL}/cupons">Ver todos os cupons</a></p>`
            : ''
        }

        ${homeOfferRowsHtml(data.offerRows ?? [])}

        ${
          data.stores.length > 0
            ? `<h2>Lojas com cupom</h2><ul>${storeListItems(data.stores.slice(0, 12))}</ul>
               <p><a href="${SITE_URL}/lojas">Ver todas as lojas</a></p>`
            : ''
        }

        ${
          data.categories.length > 0
            ? `<h2>Categorias</h2><ul>${categoryListItems(data.categories)}</ul>`
            : ''
        }

        ${
          data.posts.length > 0
            ? `<h2>Guias do Cuponito</h2><ul>${postListItems(data.posts.slice(0, 5))}</ul>
               <p><a href="${SITE_URL}/blog">Ver o blog</a></p>`
            : ''
        }
      </main>`,
    [{ name: 'Cuponito', url: canonical }],
    { stores: [], posts: [] }
  );

  return { head: renderHead(meta, [schema]), body };
}

export function renderCouponsPage(
  coupons: PrerenderCoupon[],
  categories: PrerenderCategory[],
  links: ChromeLinks
): RenderedPage {
  const canonical = `${SITE_URL}/cupons`;
  const description = COUPONS_META_DESCRIPTION;
  const updated = latestUpdate(coupons);

  const meta: HeadMeta = {
    title: 'Todos os Cupons de Desconto | Cuponito',
    description,
    canonical,
    modifiedTime: updated,
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: 'Todos os Cupons de Desconto',
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(updated ? { dateModified: updated } : {}),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Todos os Cupons', url: canonical },
      ]),
      ...(coupons.length > 0 ? [couponOfferList('Todos os Cupons de Desconto', coupons)] : []),
    ],
  };

  const body = chrome(
    `
      <main>
        <h1>Todos os cupons de desconto</h1>
        <p>${escapeHtml(description)}</p>
        ${updated ? `<p>Atualizado em <time datetime="${escapeHtml(updated)}">${formatDatePtBr(updated)}</time></p>` : ''}
        ${coupons.length > 0 ? `<ul>${couponListItems(coupons, { origin: 'html_coupons', pagePath: '/cupons' }, true)}</ul>` : '<p>Nenhum cupom ativo neste momento.</p>'}
        ${categories.length > 0 ? `<h2>Por categoria</h2><ul>${categoryListItems(categories)}</ul>` : ''}
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Cupons', url: canonical },
    ],
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

export function renderStoresPage(stores: PrerenderStore[], links: ChromeLinks): RenderedPage {
  const canonical = `${SITE_URL}/lojas`;
  const description =
    'Encontre cupons de desconto das melhores lojas do Brasil: Amazon, Shopee, Mercado Livre e centenas de outras lojas verificadas.';

  const meta: HeadMeta = {
    title: 'Lojas com Cupom de Desconto | Cuponito',
    description,
    canonical,
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        name: 'Todas as Lojas com Cupons',
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      CUPONITO_ORGANIZATION,
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Todas as Lojas', url: canonical },
      ]),
      {
        '@type': 'ItemList',
        name: 'Lojas com cupom de desconto',
        itemListElement: stores.map((store, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: store.name,
          url: `${SITE_URL}/desconto/${store.slug}`,
        })),
      },
    ],
  };

  const body = chrome(
    `
      <main>
        <h1>Todas as lojas com cupom de desconto</h1>
        <p>${escapeHtml(description)}</p>
        <p>${stores.length} lojas com cupons conferidos pela equipe do Cuponito.</p>
        ${stores.length > 0 ? `<ul>${storeListItems(stores)}</ul>` : '<p>Nenhuma loja ativa neste momento.</p>'}
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Lojas', url: canonical },
    ],
    links
  );

  return { head: renderHead(meta, [schema]), body };
}

export function renderBlogListPage(
  posts: PrerenderPostSummary[],
  links: ChromeLinks
): RenderedPage {
  const canonical = `${SITE_URL}/blog`;
  const description = BLOG_META_DESCRIPTION;
  const updated = latestUpdate(posts);

  const meta: HeadMeta = {
    title: 'Blog | Cuponito',
    description,
    canonical,
    modifiedTime: updated,
  };

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${canonical}#blog`,
        name: 'Blog do Cuponito',
        description,
        url: canonical,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${SITE_URL}/#organization` },
        blogPost: posts.map(post => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${SITE_URL}/blog/${post.slug}`,
          ...(post.published_at ? { datePublished: post.published_at } : {}),
        })),
      },
      CUPONITO_ORGANIZATION,
      breadcrumb([
        { name: 'Página Inicial', url: `${SITE_URL}/` },
        { name: 'Blog', url: canonical },
      ]),
    ],
  };

  const body = chrome(
    `
      <main>
        <h1>Blog do Cuponito</h1>
        <p>${escapeHtml(description)}</p>
        ${posts.length > 0 ? `<ul>${postListItems(posts)}</ul>` : '<p>Nenhum artigo publicado ainda.</p>'}
      </main>`,
    [
      { name: 'Cuponito', url: `${SITE_URL}/` },
      { name: 'Blog', url: canonical },
    ],
    // a listagem já linka todos os posts no corpo; repetir no rodapé é ruído
    { ...links, posts: [] }
  );

  return { head: renderHead(meta, [schema]), body };
}
