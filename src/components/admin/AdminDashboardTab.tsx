import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Ticket, Store, Zap, ToggleRight } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';
import type { StoreBrand } from '@/lib/storeBranding';
import { useCouponCategories } from '@/hooks/useCouponCategories';
import { supabase } from '@/integrations/supabase/client';

type Coupon = Tables<'coupons'>;

interface Props {
  stores: StoreBrand[] | undefined;
}

export function AdminDashboardTab({ stores }: Props) {
  const { data: coupons = [] } = useQuery<Coupon[]>({
    queryKey: ['admin-all-coupons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    staleTime: 60 * 1000,
  });

  // Cupom ativo com validade passada = a rotina diária de vencidos (pg_cron) não rodou.
  const { data: expiredActive } = useQuery<number>({
    queryKey: ['admin-expired-active-coupons'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('coupons')
        .select('id', { count: 'exact', head: true })
        .eq('status', true)
        .lt('expiry', new Date().toISOString());
      if (error) throw error;
      return count ?? 0;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: categories = [] } = useCouponCategories();

  const active = coupons.filter((c) => c.status).length;
  const flash = coupons.filter((c) => c.is_flash).length;
  const storeCount = stores?.length ?? 0;

  const stats = [
    { label: 'Total de Cupons', value: coupons.length, icon: Ticket, color: 'text-primary' },
    { label: 'Cupons Ativos', value: active, icon: ToggleRight, color: 'text-green-500' },
    { label: 'Cupons Flash', value: flash, icon: Zap, color: 'text-yellow-500' },
    { label: 'Lojas Cadastradas', value: storeCount, icon: Store, color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-foreground">Dashboard</h1><p className="text-sm text-muted-foreground">Visão geral do Cuponito</p></div>
      {expiredActive !== undefined && (
        expiredActive > 0 ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-bold">Cupons ativos já vencidos: {expiredActive}</p>
            <p>
              A rotina diária de vencidos (06:10 UTC) não rodou ou falhou. Confira no Supabase: cron.job_run_details, job
              deactivate-expired-coupons.
            </p>
          </div>
        ) : (
          <p className="text-xs text-green-700">Cupons ativos já vencidos: 0. A rotina de vencidos está em dia.</p>
        )
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle><s.icon className={`h-4 w-4 ${s.color}`} /></CardHeader>
            <CardContent><div className="text-3xl font-bold text-foreground">{s.value}</div></CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Cupons por Categoria</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {categories.map((cat) => {
              const total = coupons.filter((c) => c.category === cat.name).length;
              const activeCount = coupons.filter((c) => c.category === cat.name && c.status).length;
              if (total === 0) return null;
              return (
                <div key={cat.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg leading-none">{cat.icon || '🏷️'}</span>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ background: cat.color_hex }}
                      />
                      <span className="text-sm font-medium">{cat.name}</span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">{activeCount} ativos / {total} total</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Cupons por Loja</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stores?.map((store) => {
              const count = coupons.filter((c) => c.store === store.name).length;
              const activeCount = coupons.filter((c) => c.store === store.name && c.status).length;
              return (
                <div key={store.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-muted/30 overflow-hidden">
                      {store.logo_url ? (
                        <img src={store.logo_url} alt="" className="h-full w-full object-contain p-1" />
                      ) : (
                        <span className="text-lg">{store.icon_emoji}</span>
                      )}
                    </div>
                    <span className="text-sm font-medium">{store.name}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">{activeCount} ativos / {count} total</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}