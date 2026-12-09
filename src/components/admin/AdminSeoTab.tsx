import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Save, Settings, Link as LinkIcon, Home } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useSettings, useUpdateSettings, type SiteSettings } from '@/hooks/useSettings';
import { isValidAmazonTag } from '@/lib/affiliateTags';

export function AdminSeoTab() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const [localSettings, setLocalSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    if (settings) setLocalSettings(settings);
  }, [settings]);

  const handleSave = async (key: keyof SiteSettings) => {
    if (!localSettings) return;
    const amazonTag = localSettings.affiliate_tags?.amazon?.trim() ?? '';
    if (key === 'affiliate_tags' && amazonTag && !isValidAmazonTag(amazonTag)) {
      toast({ title: 'Tag da Amazon inválida', description: 'Use a tag do Associados, terminada em -20 (ex.: seunome-20).', variant: 'destructive' });
      return;
    }
    try {
      await updateSettings.mutateAsync({ key, value: localSettings[key] });
      toast({ title: 'Configurações salvas!', description: `A seção ${key} foi atualizada.` });
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' });
    }
  };

  if (isLoading || !localSettings) return <div className="p-8 text-center text-muted-foreground">Carregando configurações...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">SEO & Configurações Gerais</h1>
        <p className="text-sm text-muted-foreground">Controle total sobre textos, links e metadados sem código</p>
      </div>

      <div className="grid gap-6">
        {/* SEO HOME */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Home className="h-4 w-4" /> SEO da Home</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Título (use {'{month_year}'} para data automática)</label>
              <Input 
                value={localSettings.seo_defaults.home_title} 
                onChange={(e) => setLocalSettings({ ...localSettings, seo_defaults: { ...localSettings.seo_defaults, home_title: e.target.value }})} 
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Meta Description</label>
              <Textarea 
                value={localSettings.seo_defaults.home_description} 
                onChange={(e) => setLocalSettings({ ...localSettings, seo_defaults: { ...localSettings.seo_defaults, home_description: e.target.value }})}
                rows={3} 
              />
            </div>
            <Button onClick={() => handleSave('seo_defaults')} disabled={updateSettings.isPending} className="gap-1.5">
              <Save className="h-4 w-4" /> Salvar SEO
            </Button>
          </CardContent>
        </Card>

        {/* HERO SECTION */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Settings className="h-4 w-4" /> Conteúdo do Hero (Página Inicial)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Título Principal</label>
                <Input 
                  value={localSettings.hero_content.hero_title} 
                  onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, hero_title: e.target.value }})} 
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Subtítulo</label>
                <Input 
                  value={localSettings.hero_content.hero_subtitle} 
                  onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, hero_subtitle: e.target.value }})} 
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Descrição</label>
              <Textarea 
                value={localSettings.hero_content.description} 
                onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, description: e.target.value }})}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Texto do Botão WhatsApp</label>
              <Input
                value={localSettings.hero_content.button_text}
                onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, button_text: e.target.value }})}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Badge de confiança 1</label>
                <Input
                  value={localSettings.hero_content.trust_badge_1 ?? 'Verificados hoje'}
                  onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, trust_badge_1: e.target.value }})}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Badge de confiança 2</label>
                <Input
                  value={localSettings.hero_content.trust_badge_2 ?? '100% gratuito'}
                  onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, trust_badge_2: e.target.value }})}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Badge de confiança 3</label>
                <Input
                  value={localSettings.hero_content.trust_badge_3 ?? 'Economia real'}
                  onChange={(e) => setLocalSettings({ ...localSettings, hero_content: { ...localSettings.hero_content, trust_badge_3: e.target.value }})}
                />
              </div>
            </div>
            <Button onClick={() => handleSave('hero_content')} disabled={updateSettings.isPending} className="gap-1.5">
              <Save className="h-4 w-4" /> Salvar Hero
            </Button>
          </CardContent>
        </Card>

        {/* LINKS GLOBAIS */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><LinkIcon className="h-4 w-4" /> Links e Contatos</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Link do Grupo WhatsApp</label>
              <Input 
                value={localSettings.global_links.whatsapp_group} 
                onChange={(e) => setLocalSettings({ ...localSettings, global_links: { ...localSettings.global_links, whatsapp_group: e.target.value }})} 
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">E-mail de Contato</label>
              <Input 
                value={localSettings.global_links.contact_email} 
                onChange={(e) => setLocalSettings({ ...localSettings, global_links: { ...localSettings.global_links, contact_email: e.target.value }})} 
              />
            </div>
            <Button onClick={() => handleSave('global_links')} disabled={updateSettings.isPending} className="gap-1.5">
              <Save className="h-4 w-4" /> Salvar Links
            </Button>
          </CardContent>
        </Card>

        {/* TAGS DE AFILIADO */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><LinkIcon className="h-4 w-4" /> Tags de afiliado</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Tag da Amazon (Associados)</label>
              <Input
                placeholder="seunome-20"
                value={localSettings.affiliate_tags?.amazon ?? ''}
                onChange={(e) => setLocalSettings({ ...localSettings, affiliate_tags: { ...localSettings.affiliate_tags, amazon: e.target.value.trim() }})}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Todo clique em cupom ou link da Amazon sai com esta tag, mesmo que o cupom tenha sido cadastrado com outra.
                Use a mesma do Espelha Grupos. Vazio = os links saem como foram cadastrados.
              </p>
            </div>
            <Button onClick={() => handleSave('affiliate_tags')} disabled={updateSettings.isPending} className="gap-1.5">
              <Save className="h-4 w-4" /> Salvar tags
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}