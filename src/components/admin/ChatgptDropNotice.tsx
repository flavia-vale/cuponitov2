import { useMemo } from 'react';
import { useGroupJoinClicks } from '@/hooks/useGroupJoinClicks';
import { CHATGPT_ALERT_DAYS, chatgptAlert } from '@/lib/chatgptAlert';

const number = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

/** Aviso no topo do painel quando as visitas do ChatGPT que clicam em "Entrar no grupo" caem. */
export function ChatgptDropNotice() {
  const { data: clicks, error } = useGroupJoinClicks(CHATGPT_ALERT_DAYS);
  const alert = useMemo(() => (clicks ? chatgptAlert(clicks) : null), [clicks]);

  if (error) {
    return (
      <p role="status" className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        Não foi possível conferir se as visitas do ChatGPT caíram. Recarregue a página.
      </p>
    );
  }
  if (!alert || (!alert.site && alert.pages.length === 0)) return null;
  return (
    <div role="status" className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <p className="font-bold">Caíram as visitas do ChatGPT que clicam em "Entrar no grupo"</p>
      <ul className="mt-1 list-disc pl-5">
        {alert.site && (
          <li>
            Site todo: de {number(alert.site.before)} para {number(alert.site.now)} por dia (últimos 2 dias completos contra os 14 anteriores)
          </li>
        )}
        {alert.pages.map(page => (
          <li key={page.path}>
            <strong>{page.path}</strong>: nenhuma em 2 dias; foram {page.before} nos 7 dias anteriores
          </li>
        ))}
      </ul>
      <p className="mt-2">
        Abra a página para ver se está no ar e pergunte ao ChatGPT, com busca, se ele ainda a indica. Não mude endereço, título nem lista antes de saber a causa.
      </p>
    </div>
  );
}
