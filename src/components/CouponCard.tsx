import { useState } from 'react';
import { CheckCircle2, Clock, Eye } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { copyText } from '@/lib/clipboard';
import { trackEvent } from '@/lib/analytics';
import type { Tables } from '@/integrations/supabase/types';
import type { StoreBrand } from '@/lib/storeBranding';
import CouponCodeDialog from '@/components/CouponCodeDialog';
import { couponOutboundHref } from '@/lib/couponClickTracking';
import { couponSeal, couponSealLabel } from '@/lib/couponTrust';

interface Props {
  coupon: Tables<'coupons'>;
  storeBrand?: StoreBrand;
}

const CouponCard = ({ coupon, storeBrand }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const sealLabel = couponSealLabel(couponSeal(coupon));
  const isExpiring = coupon.expiry && new Date(coupon.expiry).toDateString() === new Date().toDateString();

  const maskCode = (code: string | null) => {
    if (!code) return '';
    if (code.length <= 3) return code.slice(0, 1) + '***';
    return code.slice(0, 3) + '***';
  };

  const copyAndGo = () => {
    if (coupon.code) {
      trackEvent('coupon_copy', { source: 'coupon_card', store: coupon.store });
      copyText(coupon.code);
      toast({ title: 'Cupom copiado!', description: 'Agora é só colar no carrinho.' });
      setIsOpen(true);
      return;
    }
    trackEvent('coupon_click', { source: 'coupon_card', store: coupon.store });
    window.open(couponOutboundHref(coupon, 'coupon_card', window.location.pathname), '_blank', 'noopener');
  };

  return (
    <>
      <div className="group flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white transition-all hover:shadow-lg">
        <div className="flex flex-col p-5">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background border border-black/5 p-2">
                {storeBrand?.logo_url ? (
                  <img src={storeBrand.logo_url} alt={`Logo da loja ${coupon.store}`} loading="lazy" width={48} height={48} className="h-full w-full object-contain" />
                ) : (
                  <span className="text-2xl">{storeBrand?.icon_emoji || '🏷️'}</span>
                )}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-primary tracking-wider">{coupon.store}</p>
                <div className="flex items-center gap-1.5">
                  {sealLabel && (
                    <span className="text-[10px] font-semibold text-green-600 flex items-center gap-0.5">
                      <CheckCircle2 size={10} /> {sealLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            {isExpiring && (
              <span className="flex items-center gap-1 rounded-full bg-alert-bg px-2 py-1 text-[10px] font-bold text-alert-text border border-alert-border">
                <Clock size={10} /> Vence hoje
              </span>
            )}
          </div>

          <h3 className="mb-2 line-clamp-2 text-[15px] font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
            {coupon.title}
          </h3>

          <div className="mt-4 space-y-3">
            {coupon.code ? (
              <button
                type="button"
                className="coupon-code w-full flex items-center justify-between gap-2 group/code transition-colors hover:border-primary cursor-pointer"
                onClick={copyAndGo}
              >
                <span className="font-mono text-base uppercase tracking-widest">{maskCode(coupon.code)}</span>
                <span className="flex items-center gap-1 text-right text-[10px] font-bold uppercase text-primary">
                  Ver código e ir à loja <Eye size={12} className="shrink-0" aria-hidden="true" />
                </span>
              </button>
            ) : (
              <div className="text-xs font-medium text-text-gray italic h-[46px] flex items-center">Oferta ativada pelo link</div>
            )}

            <button 
              onClick={copyAndGo}
              className="btn-primary w-full shadow-lg shadow-primary/20"
            >
              {coupon.code ? 'Copiar e ir para a loja' : 'Aproveitar oferta'}
            </button>
          </div>
        </div>
      </div>

      {coupon.code && <CouponCodeDialog coupon={coupon} origin="coupon_card" storeSlug={storeBrand?.slug} open={isOpen} onOpenChange={setIsOpen} />}
    </>
  );
};

export default CouponCard;