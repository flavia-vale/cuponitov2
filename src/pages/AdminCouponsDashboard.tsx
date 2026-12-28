"use client";

import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { Menu, ArrowLeft } from 'lucide-react';
import { useStoreBrands } from '@/hooks/useStoreBrands';
import { AdminSidebar, type AdminTab } from '@/components/admin/AdminSidebar';
import { AdminDashboardTab } from '@/components/admin/AdminDashboardTab';
import { AdminStoresTab } from '@/components/admin/AdminStoresTab';
import { AdminSeoTab } from '@/components/admin/AdminSeoTab';
import { AdminCouponsTab } from '@/components/admin/AdminCouponsTab';
import { AdminIntegrationsTab } from '@/components/admin/AdminIntegrationsTab';
import { AdminCouponCategoriesTab } from '@/components/admin/AdminCouponCategoriesTab';
import { AdminMarketingObservabilityTab } from '@/components/admin/AdminMarketingObservabilityTab';
import { AdminWhatsappGroupsTab } from '@/components/admin/AdminWhatsappGroupsTab';
import { AdminGroupFunnelTab } from '@/components/admin/AdminGroupFunnelTab';
import { AdminCouponClicksTab } from '@/components/admin/AdminCouponClicksTab';
import { ChatgptDropNotice } from '@/components/admin/ChatgptDropNotice';
import { SilentGroupsNotice } from '@/components/admin/SilentGroupsNotice';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { RoleProtectedRoute } from '@/components/auth/RoleProtectedRoute';
import { supabase } from '@/integrations/supabase/client';

const COUPON_COLUMNS = 'id, code, title, description, discount, link, store, store_id, category, expiry, expiry_text, is_flash, is_featured, status, success_rate, updated_at, created_at';

export default function AdminCouponsDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('cupons');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { data: stores, refetch: refetchStores } = useStoreBrands();

  const handleLogout = async () => { await supabase.auth.signOut(); navigate({ to: '/admin/login' }); };

  return (
    <RoleProtectedRoute requiredRoles={['coupon_admin', 'super_admin']}>
      <div className="flex min-h-screen bg-background">
        <button onClick={() => setSidebarOpen(true)} className="fixed left-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card md:hidden"><Menu className="h-4 w-4" /></button>
        <div className="hidden md:block"><AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} /></div>
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}><SheetContent side="left" className="w-56 p-0 md:hidden [&>button]:hidden"><AdminSidebar variant="mobile" activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setSidebarOpen(false); }} onLogout={handleLogout} /></SheetContent></Sheet>

        <main className="flex-1 overflow-auto md:ml-56">
          <div className="mx-auto max-w-5xl px-4 py-6 pt-14 md:pt-6">
            <Link to="/" className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition hover:bg-primary/20">
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao site
            </Link>

            {(activeTab === 'dashboard' || activeTab === 'captacao') && <ChatgptDropNotice />}
            {(activeTab === 'dashboard' || activeTab === 'cupons' || activeTab === 'grupo-whatsapp') && <SilentGroupsNotice />}
            {activeTab === 'dashboard' && <AdminDashboardTab stores={stores} />}
            {activeTab === 'lojas' && <AdminStoresTab stores={stores} refetchStores={refetchStores} />}
            {activeTab === 'seo' && <AdminSeoTab />}
            {activeTab === 'cupons' && <AdminCouponsTab />}
            {activeTab === 'categorias' && <AdminCouponCategoriesTab />}
            {activeTab === 'observabilidade' && <AdminMarketingObservabilityTab />}
            {activeTab === 'integracoes' && <AdminIntegrationsTab />}
            {activeTab === 'grupo-whatsapp' && <AdminWhatsappGroupsTab />}
            {activeTab === 'captacao' && <AdminGroupFunnelTab />}
            {activeTab === 'cliques-cupom' && <AdminCouponClicksTab />}
          </div>

        </main>
      </div>
    </RoleProtectedRoute>
  );
}