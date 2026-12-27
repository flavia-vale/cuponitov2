import { useEffect, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { X } from 'lucide-react';
import { useWhatsappGroupInfo, useWhatsappGroupPages } from '@/hooks/useWhatsappGroupPages';
import { groupInfoForPage, groupVolumeFact } from '@/lib/whatsappGroup';
import { buildJoinTrackingHref } from '@/lib/groupJoinTracking';
import { currentGclid } from '@/lib/adClickId';
import { trackEvent } from '@/lib/analytics';
import {
  INVITE_SNOOZE_KEY,
  OFFER_OPENED_KEY,
  OFFER_RETURN_ORIGIN,
  SNOOZE_AFTER_CLOSE,
  SNOOZE_AFTER_JOIN,
  readTime,
  shouldShowInvite,
  writeTime,
} from '@/lib/offerReturnInvite';

const session = () => window.sessionStorage;
const local = () => window.localStorage;

/** Chamar no clique em "Ver oferta": só anota a hora, a oferta abre normalmente. */
export function markOfferOpened() {
  writeTime(session, OFFER_OPENED_KEY, Date.now());
}

/** Faixa no rodapé com o convite do grupo, para quem abriu uma oferta e voltou. */
export default function OfferReturnInvite({ groupSlug = null }: { groupSlug?: string | null }) {
  const [visible, setVisible] = useState(false);
  const globalInfo = useWhatsappGroupInfo();
  const { data: pages } = useWhatsappGroupPages({ includeDrafts: true });
  const info = groupInfoForPage(globalInfo, pages?.find(page => page.slug === groupSlug));
  const pathname = useRouterState({ select: state => state.location.pathname });

  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      const show = shouldShowInvite({
        openedAt: readTime(session, OFFER_OPENED_KEY),
        snoozeUntil: readTime(local, INVITE_SNOOZE_KEY),
        now: Date.now(),
      });
      if (show) setVisible(true);
    };
    // Voltou para a aba (computador), voltou com o "voltar" do celular, ou a página recarregou.
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
    };
  }, []);

  if (!visible) return null;

  const close = (snooze: number) => {
    writeTime(local, INVITE_SNOOZE_KEY, Date.now() + snooze);
    writeTime(session, OFFER_OPENED_KEY, null);
    setVisible(false);
  };
  const facts = ['Grátis', groupVolumeFact(info), info.admins_only ? 'só os admins postam' : null].filter(Boolean).join(' · ');

  return (
    <aside
      aria-label="Convite para o grupo de ofertas"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-2xl bg-gradient-to-br from-[#25D366] to-[#128C7E] p-4 pr-14 text-white shadow-2xl sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-black leading-tight sm:text-lg">Quer receber a próxima oferta na hora?</p>
          <p className="mt-0.5 text-xs font-semibold text-white/90 sm:text-sm">
            {info.group_name}: {facts}
          </p>
        </div>
        <a
          href={buildJoinTrackingHref({ origin: OFFER_RETURN_ORIGIN, groupSlug, pagePath: pathname, gclid: currentGclid() })}
          target="_blank"
          rel="nofollow noopener"
          onClick={() => {
            trackEvent('whatsapp_click', { source: OFFER_RETURN_ORIGIN, context: groupSlug });
            // Depois do clique seguir: esconder antes cancelaria a navegação em alguns celulares.
            window.setTimeout(() => close(SNOOZE_AFTER_JOIN), 0);
          }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-white px-6 text-sm font-black uppercase tracking-wide text-[#128C7E] shadow"
        >
          Entrar no grupo grátis
        </a>
        <button
          type="button"
          onClick={() => close(SNOOZE_AFTER_CLOSE)}
          aria-label="Fechar convite"
          className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-black/10"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
