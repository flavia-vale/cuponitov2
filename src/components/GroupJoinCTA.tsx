import { CalendarClock, Radio, Send } from 'lucide-react';
import { useRouterState } from '@tanstack/react-router';
import { useWhatsappGroupInfo, useWhatsappGroupPages } from '@/hooks/useWhatsappGroupPages';
import { groupInfoForPage, groupVolumeFact, safeTelegramUrl, seasonCountdown, seasonCountdownText } from '@/lib/whatsappGroup';
import { trackEvent } from '@/lib/analytics';
import { buildJoinTrackingHref } from '@/lib/groupJoinTracking';
import { currentGclid } from '@/lib/adClickId';
import GroupJoinQr from '@/components/GroupJoinQr';

const WhatsAppIcon = ({ className = 'h-6 w-6' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/** Botão azul do canal do Telegram: separado do verde, com a cor do Telegram. */
function TelegramButton({ href, onClick, className = '' }: { href: string; onClick: () => void; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow noopener"
      onClick={onClick}
      className={`mx-auto inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#229ED9] font-black uppercase tracking-wide text-white shadow transition-transform hover:scale-[1.03] hover:bg-[#1c8cc2] active:scale-95 ${className}`}
    >
      <Send className="h-5 w-5" />
      Prefere Telegram?
    </a>
  );
}

export interface GroupJoinCTAProps {
  title?: string;
  text?: string;
  /**
   * Página do grupo cujo link vale (Link Inteligente próprio); sem ela, o link global.
   * O botão passa pelo /entrar, que mede a página e resolve o destino.
   */
  groupSlug?: string | null;
  /** Página do grupo no site ("como funciona"), link interno. */
  learnMoreHref?: string;
  /** Origem do clique no analytics. */
  source: string;
  context?: string | null;
  className?: string;
  /** Faixa curta para o topo da página: título, fatos e botão, sem o canal. */
  compact?: boolean;
  /** Faixa em coluna em qualquer tela, para caixas estreitas (aviso do cupom). */
  stacked?: boolean;
}

/**
 * Chamada única para entrar no grupo de ofertas: centralizada, botão grande
 * e o canal como alternativa. Todas as chamadas do site usam esta, para o
 * botão não divergir de página para página.
 */
export default function GroupJoinCTA({
  title = 'Receba as ofertas no WhatsApp',
  text,
  groupSlug = null,
  learnMoreHref,
  source,
  context = null,
  className = '',
  compact = false,
  stacked = false,
}: GroupJoinCTAProps) {
  const globalInfo = useWhatsappGroupInfo();
  // Com rascunhos: página despublicada pode guardar só o link de um grupo de nicho (ex.: festas).
  const { data: pages } = useWhatsappGroupPages({ includeDrafts: true });
  // Grupo de nicho: nome e assuntos dele, não os do grupo geral.
  const groupPage = pages?.find(page => page.slug === groupSlug);
  const info = groupInfoForPage(globalInfo, groupPage);
  const pathname = useRouterState({ select: state => state.location.pathname });
  const gclid = currentGclid();
  const joinUrl = buildJoinTrackingHref({ origin: source, groupSlug, pagePath: pathname, gclid });
  // Canal do Telegram da página: também passa pelo /entrar, que resolve o destino.
  const telegramUrl = safeTelegramUrl(groupPage?.telegram_url)
    ? buildJoinTrackingHref({ origin: source, groupSlug, pagePath: pathname, channel: 'telegram', gclid })
    : null;
  // Data do painel (ex.: Black Friday); some sozinha depois do dia.
  const countdown = seasonCountdown(info);
  const countdownText = countdown ? seasonCountdownText(countdown) : null;
  const facts = [
    'Grátis',
    ...(groupVolumeFact(info) ? [groupVolumeFact(info)!] : []),
    ...(info.admins_only ? ['só os admins postam'] : []),
  ];

  if (compact) {
    return (
      <section
        className={`flex w-full flex-col items-center gap-3 rounded-2xl bg-gradient-to-br from-[#25D366] to-[#128C7E] px-4 py-4 text-center text-white shadow-lg shadow-green-600/20 ${stacked ? '' : 'sm:flex-row sm:justify-between sm:px-6 sm:text-left'} ${className}`}
      >
        <div className="flex items-center gap-3">
          <WhatsAppIcon className="hidden h-9 w-9 shrink-0 sm:block" />
          <div>
            <h2 className="text-base font-black leading-tight text-white sm:text-lg">{title}</h2>
            <p className="mt-0.5 text-xs font-semibold text-white/90">{text ?? facts.join(' · ')}</p>
            {countdownText && (
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-black/15 px-2.5 py-0.5 text-[11px] font-bold">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> {countdownText}
              </p>
            )}
          </div>
        </div>
        <div className={`flex w-full shrink-0 flex-col gap-2 ${stacked ? '' : 'sm:w-auto sm:flex-row'}`}>
        <a
          href={joinUrl}
          target="_blank"
          rel="nofollow noopener"
          onClick={() => trackEvent('whatsapp_click', { source, context })}
          className={`inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black uppercase tracking-wide text-[#128C7E] shadow transition-transform hover:scale-[1.03] active:scale-95 ${stacked ? '' : 'sm:w-auto'}`}
        >
          <WhatsAppIcon className="h-5 w-5" />
          Entrar no grupo grátis
        </a>
        {telegramUrl && (
          <TelegramButton
            href={telegramUrl}
            onClick={() => trackEvent('whatsapp_click', { source: `${source}_telegram`, context })}
            className={`px-6 py-3 text-sm ${stacked ? '' : 'sm:w-auto'}`}
          />
        )}
        </div>
        <GroupJoinQr source={source} groupSlug={groupSlug} pagePath={pathname} size={84} label="No computador? Escaneie" className="shrink-0" />
      </section>
    );
  }

  return (
    <section
      className={`mx-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#25D366] to-[#128C7E] px-5 py-8 text-center text-white shadow-xl shadow-green-600/20 sm:px-10 sm:py-10 ${className}`}
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
        <WhatsAppIcon className="h-8 w-8 text-white" />
      </div>
      {countdownText && (
        <p className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-xs font-bold sm:text-sm">
          <CalendarClock className="h-4 w-4" aria-hidden="true" /> {countdownText}
        </p>
      )}
      <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-white/90 sm:text-base">
        {text ?? `${info.group_name}: ofertas de ${info.stores}.`}
      </p>

      <a
        href={joinUrl}
        target="_blank"
        rel="nofollow noopener"
        onClick={() => trackEvent('whatsapp_click', { source, context })}
        className="group relative mx-auto mt-6 inline-flex w-full max-w-sm items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-lg font-black uppercase tracking-wide text-[#128C7E] shadow-lg transition-transform hover:scale-[1.03] active:scale-95 sm:w-auto"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2.5s] motion-reduce:hidden" aria-hidden="true" />
        <WhatsAppIcon className="relative h-6 w-6" />
        <span className="relative">Entrar no grupo grátis</span>
      </a>

      {telegramUrl && (
        <div className="mt-3">
          <TelegramButton
            href={telegramUrl}
            onClick={() => trackEvent('whatsapp_click', { source: `${source}_telegram`, context })}
            className="max-w-sm px-8 py-3 text-base sm:w-auto"
          />
        </div>
      )}

      <p className="mt-4 text-xs font-semibold text-white/85 sm:text-sm">{facts.join(' · ')}</p>

      <GroupJoinQr source={source} groupSlug={groupSlug} pagePath={pathname} className="mx-auto mt-5" />

      <div className="mt-3 flex flex-col items-center justify-center gap-2 text-sm font-bold sm:flex-row sm:gap-5">
        {info.channel_url && (
          <a
            href={info.channel_url}
            target="_blank"
            rel="nofollow noopener noreferrer"
            onClick={() => trackEvent('whatsapp_click', { source: `${source}_channel`, context })}
            className="inline-flex items-center gap-1.5 text-white underline-offset-4 hover:underline"
          >
            <Radio className="h-4 w-4" /> Prefere o canal? Seguir o canal
          </a>
        )}
        {learnMoreHref && (
          <a href={learnMoreHref} className="text-white/90 underline-offset-4 hover:underline">
            Como funciona o grupo
          </a>
        )}
      </div>
    </section>
  );
}
