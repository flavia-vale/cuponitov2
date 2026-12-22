import { useMemo } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { useLatestGroupOffers } from '@/hooks/useLatestGroupOffers';
import { useWhatsappGroupInfo, useWhatsappGroupPages } from '@/hooks/useWhatsappGroupPages';
import { SILENCE_HOURS, silentGroups } from '@/lib/groupSilence';

const when = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

/**
 * Grupo cujas ofertas não chegam ao site há mais de 24 h. Não prova que o grupo parou: em 22/12 quatro
 * grupos ativos no WhatsApp estavam com a lista do Link Inteligente vazia ou desligada.
 */
export function SilentGroupsNotice() {
  const { data: pages } = useWhatsappGroupPages({ includeDrafts: true });
  const { data: settings } = useSettings();
  const { data: latest } = useLatestGroupOffers();
  const info = useWhatsappGroupInfo();
  const groups = useMemo(
    () => (pages && settings && latest ? silentGroups(pages, settings.global_links?.whatsapp_group ?? null, info.group_name, latest) : []),
    [pages, settings, latest, info.group_name]
  );

  if (groups.length === 0) return null;
  return (
    <div role="status" className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <p className="font-bold">
        {groups.length === 1 ? '1 grupo' : `${groups.length} grupos`} sem oferta nova no site há mais de {SILENCE_HOURS} horas
      </p>
      <ul className="mt-1 list-disc pl-5">
        {groups.map(group => (
          <li key={group.feed}>
            <strong>{group.name}</strong>: {group.lastSentAt ? `última em ${when(group.lastSentAt)}` : 'nenhuma nos últimos 7 dias'}
            {group.volume && ` (no painel: ${group.volume})`}
          </li>
        ))}
      </ul>
      <p className="mt-2">
        Se o grupo está ativo no WhatsApp, confira no Espelha Grupos se ele está ligado ao Link Inteligente e se os envios saem com sucesso.
      </p>
    </div>
  );
}
