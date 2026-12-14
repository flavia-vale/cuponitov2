import { useMemo } from 'react';
import type { Coupon } from '@/hooks/useCoupons';
import { SITE_URL, categoryHeading } from '@/lib/seo';
import { DEFAULT_CHANNEL_URL } from '@/lib/whatsappGroup';
import { useSettings } from '@/hooks/useSettings';
import { LEGAL_ORGANIZATION_FIELDS, organizationSameAs, socialProfileUrls } from '@/lib/organization';
import { authorPersonSchema, FLAVIA_VALE_LINKEDIN, type AuthorProfile } from '@/lib/authors';

function fallbackValidThrough() {
  return `${new Date().getFullYear()}-12-31`;
}

// ── Breadcrumbs ──────────────────────────────────────────────────────────────

function breadcrumbHome() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
    ],
  };
}

function breadcrumbStore(storeName: string, slug: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: `Cupons de Desconto ${storeName}`, item: `${SITE_URL}/desconto/${slug}` },
    ],
  };
}

function breadcrumbBlog(articleTitle: string, articleSlug: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: articleTitle, item: `${SITE_URL}/blog/${articleSlug}` },
    ],
  };
}

function breadcrumbLojas() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Todas as Lojas", item: `${SITE_URL}/lojas` },
    ],
  };
}

function breadcrumbCupons() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Todos os Cupons", item: `${SITE_URL}/cupons` },
    ],
  };
}

function breadcrumbAbout() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Quem somos", item: `${SITE_URL}/quem-somos` },
    ],
  };
}

function breadcrumbBlogList() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
    ],
  };
}

// ── Schemas base ─────────────────────────────────────────────────────────────

// Perfis extras da marca (painel). Definidos no início do hook, antes de montar os schemas.
let panelSocialProfiles: string[] = [];

function orgSchema(name = 'Cuponito', url = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    description: "Cupons de desconto atualizados diariamente para Amazon, Shopee e Mercado Livre.",
    logo: `${SITE_URL}/og-default.png`,
    ...LEGAL_ORGANIZATION_FIELDS,
    // Canal do WhatsApp é perfil estável da marca; convite de grupo expira.
    sameAs: organizationSameAs(panelSocialProfiles, [DEFAULT_CHANNEL_URL]),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      availableLanguage: "Portuguese",
    },
  };
}

// Autora com a MESMA descrição usada no Espelha Grupos: é isso que amarra a
// entidade "Flávia Vale" nos dois domínios para as IAs e para o Google.
const FLAVIA_VALE_PERSON = {
  "@type": "Person",
  "@id": "https://espelhagrupos.com.br/quem-somos#person",
  name: "Flávia Vale",
  description:
    "Fundadora do Espelha Grupos, trabalha com tecnologia e opera grupos de ofertas desde 2023.",
  url: "https://espelhagrupos.com.br/quem-somos",
  sameAs: [
    "https://espelhagrupos.com.br/quem-somos",
    `${SITE_URL}/quem-somos`,
    FLAVIA_VALE_LINKEDIN,
  ],
};

function aboutOrgSchema() {
  return {
    ...orgSchema(),
    founder: FLAVIA_VALE_PERSON,
    email: 'contato@cuponito.com.br',
    sameAs: organizationSameAs(panelSocialProfiles, [
      "https://espelhagrupos.com.br/quem-somos",
      DEFAULT_CHANNEL_URL,
    ]),
  };
}

function aboutPageSchema() {
  const canonicalUrl = `${SITE_URL}/quem-somos`;
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Quem somos nós",
    url: canonicalUrl,
    inLanguage: "pt-BR",
    description:
      "Conheça a história do Cuponito e nossa missão de encontrar cupons testados e descontos bons no Brasil.",
    mainEntity: aboutOrgSchema(),
  };
}

function howToSchema(storeName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `Como usar cupom ${storeName}`,
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Escolha seu cupom",
        text: `Navegue pelos cupons disponíveis e clique em "Copiar" no código que quiser usar.`,
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: `Vá para a ${storeName}`,
        text: `Clique em "Copiar e ir à loja" — você será redirecionado direto para a ${storeName} com o código já copiado.`,
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Adicione ao carrinho",
        text: "Escolha o produto desejado e adicione ao carrinho de compras normalmente.",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Cole o código e economize",
        text: "No carrinho, procure o campo de cupom de desconto, cole o código copiado e clique em Aplicar.",
      },
    ],
  };
}

function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Cuponito",
    url: SITE_URL,
    description: "Cupons de desconto atualizados diariamente para Amazon, Shopee e Mercado Livre.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/cupons?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

function faqPageSchema(storeName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `O cupom ${storeName} é gratuito?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Sim, todos os cupons listados aqui são completamente gratuitos. O Cuponito nunca cobra para exibir ou liberar um cupom.`,
        },
      },
      {
        "@type": "Question",
        name: `Os cupons ${storeName} funcionam no app?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `A maioria dos cupons funciona tanto no site quanto no app. Alguns podem ser exclusivos do app.`,
        },
      },
      {
        "@type": "Question",
        name: `Com que frequência os cupons são atualizados?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Nossa equipe verifica e atualiza os cupons da ${storeName} várias vezes ao dia.`,
        },
      },
    ],
  };
}


function collectionPageSchema(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: `${SITE_URL}${path}`,
    isPartOf: {
      "@type": "WebSite",
      name: "Cuponito",
      url: SITE_URL,
    },
  };
}

function couponItemList(listName: string, coupons: Coupon[]) {
  const fallback = fallbackValidThrough();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    itemListElement: coupons.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Offer",
        name: `${c.title}${c.code ? ` — Código: ${c.code}` : ''}${c.discount ? ` (${c.discount})` : ''}`,
        description: `${c.title}${c.code ? ` — Use o código: ${c.code}` : ''}${c.discount ? ` — Desconto: ${c.discount}` : ''} na loja ${c.store}.`,
        url: c.link,
        seller: { "@type": "Organization", name: c.store },
        priceCurrency: "BRL",
        price: "0",
        validThrough: c.expiry || fallback,
        availability: "https://schema.org/InStock",
      },
    })),
  };
}

export interface BlogArticle {
  title: string;
  slug: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  authorUrl?: string;
  /** Perfil completo da autora: vira o mesmo Person do HTML do servidor. */
  author?: AuthorProfile;
  imageUrl?: string;
}

function blogPostingSchema(article: BlogArticle) {
  const canonicalUrl = `${SITE_URL}/blog/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    headline: article.title,
    description: article.description,
    url: canonicalUrl,
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
    author: article.author
      ? authorPersonSchema(article.author)
      : {
          "@type": "Person",
          name: article.authorName || "Cuponito",
          ...(article.authorUrl ? { url: article.authorUrl } : {}),
        },
    publisher: orgSchema(),
    ...(article.imageUrl ? { image: article.imageUrl } : {}),
  };
}

// ── Tipos de rota ─────────────────────────────────────────────────────────────

type HomeRoute = { type: 'home'; coupons: Coupon[] };
type StoreRoute = { type: 'store'; storeName: string; slug: string; coupons: Coupon[] };
type BlogRoute = { type: 'blog'; article: BlogArticle };
type LojasRoute = { type: 'lojas' };
type CuponsRoute = { type: 'cupons' };
type BlogListRoute = { type: 'blog-list' };
type CategoriaRoute = { type: 'categoria'; categoryName: string; slug: string; coupons: Coupon[] };
type AboutRoute = { type: 'about' };
type GenericRoute = { type: 'generic' };

export type JsonLdRoute =
  | HomeRoute
  | StoreRoute
  | BlogRoute
  | LojasRoute
  | CuponsRoute
  | BlogListRoute
  | CategoriaRoute
  | AboutRoute
  | GenericRoute;

const DEFAULT_JSON_LD_ROUTE: JsonLdRoute = { type: 'generic' };

export function useJsonLd(route?: JsonLdRoute | null): object[] {
  const safeRoute = route ?? DEFAULT_JSON_LD_ROUTE;
  const { data: settings } = useSettings();
  const profiles = socialProfileUrls(settings?.social_profiles);
  const profilesKey = profiles.join('|');
  panelSocialProfiles = profiles;

  return useMemo(() => {
    switch (safeRoute.type) {
      case 'home':
        return [
          websiteSchema(),
          orgSchema(),
          breadcrumbHome(),
          ...(safeRoute.coupons.length > 0
            ? [couponItemList("Top Cupons de Desconto", safeRoute.coupons)]
            : []),
        ];
      case 'store':
        return [
          { ...orgSchema(safeRoute.storeName, `${SITE_URL}/desconto/${safeRoute.slug}`) },
          breadcrumbStore(safeRoute.storeName, safeRoute.slug),
          faqPageSchema(safeRoute.storeName),
          howToSchema(safeRoute.storeName),
          ...(safeRoute.coupons.length > 0
            ? [couponItemList(`Cupons de Desconto ${safeRoute.storeName}`, safeRoute.coupons)]
            : []),
        ];
      case 'blog':
        return [
          orgSchema(),
          breadcrumbBlog(safeRoute.article.title, safeRoute.article.slug),
          blogPostingSchema(safeRoute.article),
        ];
      case 'lojas':
        return [
          orgSchema(),
          breadcrumbLojas(),
          collectionPageSchema('Todas as Lojas com Cupons', 'Lista de lojas parceiras com cupons e ofertas.', '/lojas'),
        ];
      case 'cupons':
        return [
          orgSchema(),
          breadcrumbCupons(),
          collectionPageSchema('Todos os Cupons de Desconto', 'Lista atualizada de cupons de desconto verificados.', '/cupons'),
        ];
      case 'about':
        return [
          aboutOrgSchema(),
          breadcrumbAbout(),
          aboutPageSchema(),
        ];
      case 'blog-list':
        return [orgSchema(), breadcrumbBlogList()];
      case 'categoria':
        return [
          orgSchema(),
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Página Inicial", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Cupons", item: `${SITE_URL}/cupons` },
              { "@type": "ListItem", position: 3, name: safeRoute.categoryName, item: `${SITE_URL}/categoria/${safeRoute.slug}` },
            ],
          },
          collectionPageSchema(categoryHeading(safeRoute.categoryName), `Lista de cupons da categoria ${safeRoute.categoryName}.`, `/categoria/${safeRoute.slug}`),
          ...(safeRoute.coupons.length > 0
            ? [couponItemList(categoryHeading(safeRoute.categoryName), safeRoute.coupons)]
            : []),
        ];
      case 'generic':
      default:
        return [orgSchema()];
    }
  }, [safeRoute, profilesKey]);
}
