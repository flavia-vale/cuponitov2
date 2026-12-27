import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import GroupJoinCTA from '@/components/GroupJoinCTA';
import { useWhatsappGroupPages } from '@/hooks/useWhatsappGroupPages';
import { useCouponCategories } from '@/hooks/useCouponCategories';
import { copyText } from '@/lib/clipboard';
import { trackEvent } from '@/lib/analytics';
import { couponOutboundHref } from '@/lib/couponClickTracking';
import { groupPageForStore, nicheGroupSlug } from '@/lib/whatsappGroup';

interface DialogCoupon {
  id: string;
  code: string | null;
  title: string;
  store: string;
  category: string | null;
  link: string | null;
}

interface Props {
  coupon: DialogCoupon;
  /** Loja do cupom, para achar o grupo ligado a ela no painel. */
  storeSlug?: string | null;
  /** Botão que abriu o aviso: vai na medição do clique para a loja. */
  origin: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Abre antes da loja: ela só abre, em outra aba, pelo botão daqui. O aviso continua aberto na
 * aba do Cuponito, e quem volta encontra o código (caso a cópia tenha falhado) e o convite do grupo.
 */
export default function CouponCodeDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-6 text-center sm:max-w-md">
        <CodeContent {...props} />
      </DialogContent>
    </Dialog>
  );
}

function CodeContent({ coupon, storeSlug, origin }: Props) {
  const [copied, setCopied] = useState(false);
  const { data: groupPages } = useWhatsappGroupPages();
  const { data: categories } = useCouponCategories();
  const groupPage = groupPageForStore(groupPages ?? [], storeSlug ?? '', nicheGroupSlug([coupon], categories ?? []));

  const handleCopy = () => {
    trackEvent('coupon_click', { source: origin, store: coupon.store });
    copyText(coupon.code ?? '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <DialogHeader className="flex flex-col items-center">
        <DialogTitle className="text-xl font-bold">Cupom {coupon.store}</DialogTitle>
        <DialogDescription className="pt-1 text-center text-sm font-medium">{coupon.title}</DialogDescription>
      </DialogHeader>

      <div className="mt-2 space-y-4">
        <div className="rounded-xl border-2 border-dashed border-[#FF4D00] bg-[#FFF0EB] p-4">
          <span className="select-all break-all font-mono text-2xl font-black uppercase tracking-widest text-[#FF4D00]">
            {coupon.code}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">Copie o código e cole no carrinho de compras.</p>
        <a
          href={couponOutboundHref(coupon, origin, window.location.pathname)}
          target="_blank"
          rel="sponsored nofollow noopener"
          onClick={handleCopy}
          className="flex h-14 w-full items-center justify-center rounded-xl bg-[#FF4D00] text-base font-bold text-white transition-colors hover:bg-[#D83C00]"
        >
          {copied ? 'Copiado!' : 'Copiar e ir à loja'}
        </a>
        <GroupJoinCTA
          compact
          stacked
          groupSlug={groupPage?.slug}
          source="coupon_modal"
          context={coupon.store}
        />
      </div>
    </>
  );
}
