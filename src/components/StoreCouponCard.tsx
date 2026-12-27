import { useState } from 'react';
import { Eye, ShieldCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn, isExpired } from '@/lib/utils';
import { copyText } from '@/lib/clipboard';
import type { Tables } from '@/integrations/supabase/types';
import CouponCodeDialog from '@/components/CouponCodeDialog';
import { couponOutboundHref } from '@/lib/couponClickTracking';
import { couponSeal, couponSealLabel } from '@/lib/couponTrust';

interface Props {
  coupon: Tables<'coupons'>;
  isExpired?: boolean;
  storeSlug?: string | null;
}

export default function StoreCouponCard({ coupon, isExpired: isExpiredProp = false, storeSlug }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const isCode = !!coupon.code;
  const expired = isExpiredProp || isExpired(coupon.expiry);
  
  const seal = couponSeal(coupon);
  const sealLabel = couponSealLabel(seal);
  // Selo "Verificado" só com validação de verdade (antes valia para qualquer cupom com data).
  const isVerified = !expired && seal.kind === 'verificado';
  const isExpiring = coupon.expiry && !expired && (new Date(coupon.expiry).getTime() - new Date().getTime() < 48 * 60 * 60 * 1000);

  const maskCode = (code: string | null) => {
    if (!code) return '';
    if (code.length <= 3) return code.slice(0, 1) + '***';
    return code.slice(0, 3) + '***';
  };

  const handleAction = () => {
    if (isCode) {
      copyText(coupon.code || '');
      toast({ title: 'Cupom copiado!', description: 'Agora é só colar no carrinho.' });
      setIsOpen(true);
      return;
    }
    window.open(couponOutboundHref(coupon, 'store_coupon_card', window.location.pathname), '_blank', 'noopener');
  };

  return (
    <>
      <div className={cn(
        "coupon-card group bg-white border border-[#e8e5e0] rounded-[14px] overflow-hidden transition-all hover:shadow-[0_4px_16px_rgba(255,77,0,0.08)] hover:border-[#FFB090]",
        expired && "opacity-55 grayscale-[0.5]"
      )}>
        <div className="coupon-card-inner flex flex-col sm:flex-row">
          <div className={cn(
            "coupon-accent w-full h-1.5 sm:w-[6px] sm:h-auto shrink-0",
            !isCode ? "bg-[#2E7D32]" : "bg-[#FF4D00]",
            coupon.category === 'Frete Grátis' && "bg-[#1565C0]",
            expired && "bg-gray-400"
          )} />

          <div className="coupon-body flex-1 p-4 sm:p-[14px_16px]">
            <div className="coupon-top flex flex-col sm:flex-row items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <div className="coupon-badges flex flex-wrap gap-[5px] mb-1.5">
                  {expired ? (
                    <span className="coupon-type-badge bg-[#f0f0f0] text-[#999] py-0.5 px-2 rounded-lg text-[10px] font-bold">Expirado</span>
                  ) : (
                    <>
                      <span className={cn(
                        "coupon-type-badge py-0.5 px-2 rounded-lg text-[10px] font-bold",
                        isCode ? "badge-code bg-[#FFF0EB] text-[#FF4D00]" : "badge-offer bg-[#EAF3DE] text-[#2E7D32]"
                      )}>
                        {isCode ? 'Código' : 'Oferta'}
                      </span>
                      {isVerified && (
                        <span className="coupon-type-badge bg-green-100 text-green-700 py-0.5 px-2 rounded-lg text-[10px] font-bold flex items-center gap-1">
                          <ShieldCheck size={10} /> Verificado
                        </span>
                      )}
                    </>
                  )}
                </div>
                <h3 className="coupon-title text-sm font-bold text-[#1a1a1a] leading-tight mb-1 break-words">
                  {coupon.title}
                </h3>
                <p className="coupon-desc text-xs text-[#666] line-clamp-2 leading-relaxed mb-2.5">
                  {coupon.description}
                </p>
              </div>
              
              <div className={cn(
                "coupon-discount text-xl sm:text-[22px] font-black shrink-0 leading-none",
                !isCode ? "text-[#2E7D32]" : "text-[#FF4D00]",
                expired && "text-gray-400"
              )}>
                {coupon.discount}
              </div>
            </div>

            <div className="coupon-meta flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[11px] text-[#aaa]">
              {sealLabel && (
                <span className="coupon-meta-item flex items-center gap-1 valid text-[#2E7D32] font-semibold">
                  ✓ {sealLabel}
                </span>
              )}
              {isExpiring && (
                <span className="coupon-meta-item flex items-center gap-1 text-[#E65100] font-bold">
                  ⏰ Vence em breve
                </span>
              )}
            </div>
          </div>

          <div className="coupon-action p-4 sm:p-[12px_16px_12px_0] flex flex-col items-center sm:items-end justify-center gap-2 sm:min-w-[180px]">
            {isCode ? (
              <button
                type="button"
                onClick={handleAction}
                className="group/code w-full cursor-pointer space-y-2"
              >
                <span className="code-box flex items-center overflow-hidden rounded-xl border-2 border-dashed border-[#FF4D00]">
                  <span className="code-text flex-1 bg-[#FFF0EB] px-2 py-2 text-center font-mono text-sm font-bold uppercase tracking-widest text-[#FF4D00]">
                    {maskCode(coupon.code)}
                  </span>
                  <span className="flex items-center justify-center bg-[#FF4D00] px-3 py-2">
                    <Eye size={16} className="text-white" aria-hidden="true" />
                  </span>
                </span>
                <span className="go-btn block w-full rounded-lg border-[1.5px] border-[#FF4D00] py-2.5 text-xs font-bold text-[#FF4D00] transition-all group-hover/code:bg-[#FF4D00] group-hover/code:text-white">
                  Ver código e ir à loja ↗
                </span>
              </button>
            ) : (
              <button 
                onClick={handleAction}
                className="activate-btn w-full bg-[#FF4D00] hover:bg-[#D83C00] text-white font-bold py-3 rounded-lg text-xs transition-all"
              >
                Aproveitar oferta ↗
              </button>
            )}
          </div>
        </div>
      </div>

      {isCode && <CouponCodeDialog coupon={coupon} origin="store_coupon_card" storeSlug={storeSlug} open={isOpen} onOpenChange={setIsOpen} />}
    </>
  );
}