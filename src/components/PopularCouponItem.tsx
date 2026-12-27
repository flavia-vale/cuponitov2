import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { copyText } from '@/lib/clipboard';
import { trackEvent } from '@/lib/analytics';
import type { Coupon } from '@/hooks/useCoupons';
import type { StoreBrand } from '@/lib/storeBranding';
import StoreIcon from './StoreIcon';
import CouponCodeDialog from './CouponCodeDialog';
import { couponOutboundHref } from '@/lib/couponClickTracking';

interface Props {
  coupon: Coupon;
  storeBrand?: StoreBrand;
}

const PopularCouponItem = ({ coupon, storeBrand }: Props) => {
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const brandColor = storeBrand?.brand_color || '#94a3b8';

  const handleAction = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (coupon.code) {
      trackEvent('coupon_copy', { source: 'popular_coupon_item', store: coupon.store });
      copyText(coupon.code);
      setCopied(true);
      setIsOpen(true);
      toast({ title: 'Código copiado!', description: 'Use no carrinho para economizar.' });
      setTimeout(() => setCopied(false), 2000);
      return;
    }
    trackEvent('coupon_click', { source: 'popular_coupon_item', store: coupon.store });
    window.open(couponOutboundHref(coupon, 'popular_coupon_item', window.location.pathname), '_blank', 'noopener');
  };

  const hasCode = Boolean(coupon.code);

  return (
    <>
    <div 
      onClick={() => handleAction()}
      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-white p-3 sm:p-4 transition-all hover:shadow-md hover:border-primary/20"
    >
      <StoreIcon
        name={coupon.store}
        brandColor={brandColor}
        logoUrl={storeBrand?.logo_url}
        size="md"
      />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-black text-foreground sm:text-base">
          {coupon.title}
        </h3>
        <p className="text-[10px] font-bold text-muted-foreground/80 uppercase">
          {coupon.store}
        </p>
      </div>

      <button
        onClick={handleAction}
        className={cn(
          "flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl w-14 h-14 sm:w-16 sm:h-16 text-[10px] font-black uppercase leading-tight transition-all active:scale-95",
          copied
            ? "bg-green-50 text-green-600 border border-green-300"
            : "bg-[#ff5200] text-white hover:bg-[#e04a00]"
        )}
      >
        {copied ? (
          <>
            <Check size={16} />
            <span>OK!</span>
          </>
        ) : (
          <>
            <ArrowRight size={16} />
            <span>{hasCode ? 'Copiar e ir' : 'Ir'}</span>
          </>
        )}
      </button>
    </div>
    {/* Fora do cartão: clique dentro do aviso não pode reabrir o aviso. */}
    {hasCode && <CouponCodeDialog coupon={coupon} origin="popular_coupon_item" storeSlug={storeBrand?.slug} open={isOpen} onOpenChange={setIsOpen} />}
    </>
  );
};

export default PopularCouponItem;