-- A data "Atualizado em" dos posts (e o lastmod do sitemap e o dateModified) mudava a CADA VISITA:
-- increment_blog_views() faz UPDATE em views_count e o gatilho carimbava updated_at = now().
-- Em 21/12/2026, 12 dos 13 posts do sitemap diziam ter sido atualizados no próprio dia.
-- Agora o gatilho só dispara quando o UPDATE mexe em coluna de conteúdo.
-- Pode rodar de novo sem estragar nada.
DROP TRIGGER IF EXISTS update_blog_posts_updated_at ON public.blog_posts;
CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW
  WHEN (
    (to_jsonb(OLD) - 'views_count' - 'updated_at')
    IS DISTINCT FROM (to_jsonb(NEW) - 'views_count' - 'updated_at')
  )
  EXECUTE FUNCTION public.update_updated_at_column();
