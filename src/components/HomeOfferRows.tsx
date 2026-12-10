import { useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useHomeOfferRows } from '@/hooks/useHomeOfferRows';
import { formatOfferText, storeLabel, type GroupOffer } from '@/lib/groupOfferFeed';
import { rowOfferTitle, validOldPrice } from '@/lib/homeOfferRows';
import { buildOfferClickHref } from '@/lib/offerClickTracking';
import { buildJoinTrackingHref } from '@/lib/groupJoinTracking';

function OfferThumb({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="mb-3 flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-white">
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          width={160}
          height={160}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <ShoppingBag className="h-8 w-8 text-muted-foreground/50" aria-hidden="true" />
      )}
    </div>
  );
}

function OfferCard({ offer, groupSlug }: { offer: GroupOffer; groupSlug: string }) {
  const shown = formatOfferText(offer.text);
  const title = rowOfferTitle(offer.text);
  const href = buildOfferClickHref({ link: offer.link, groupSlug, origin: `home_row_${groupSlug}`, pagePath: '/' }) ?? offer.link;
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored nofollow noopener"
      className="flex min-w-0 flex-col rounded-3xl border border-border bg-white p-3 transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <OfferThumb src={offer.image} alt={title} />
      <p className="mb-1 text-[11px] font-black uppercase tracking-wide text-[#ff5200]">{storeLabel(offer.store)}</p>
      <p className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-foreground">{title}</p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
        {validOldPrice(shown.oldPrice, shown.price) && <s className="text-xs text-muted-foreground">{shown.oldPrice}</s>}
        <span className="text-base font-black text-[oklch(0.5_0.15_150)]">{shown.price}</span>
      </p>
    </a>
  );
}

/**
 * Faixas de ofertas por assunto: seis ofertas de cada grupo de nicho, com foto, nome e preço
 * "de → por". Mesmas ofertas do HTML do servidor (`homeOfferRowsHtml` em prerender/render.ts).
 */
export default function HomeOfferRows() {
  const { data: rows } = useHomeOfferRows();
  if (!rows || rows.length === 0) return null;
  return (
    <>
      {rows.map(row => (
        <section key={row.slug} className="mx-auto max-w-6xl px-4 py-5" aria-labelledby={`home-row-${row.slug}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 id={`home-row-${row.slug}`} className="text-lg font-bold tracking-tight text-foreground">
              {row.title}
            </h2>
            <div className="flex items-center gap-4 text-xs font-bold text-[#ff5200]">
              <a
                href={buildJoinTrackingHref({ origin: 'home_row', groupSlug: row.slug, pagePath: '/' })}
                rel="nofollow noopener"
                className="hover:underline"
              >
                Receber no WhatsApp
              </a>
              <a href={row.href} className="flex items-center gap-1 hover:underline">
                Ver todas <ArrowRight size={14} />
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {row.offers.map(offer => (
              <OfferCard key={offer.link} offer={offer} groupSlug={row.slug} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
