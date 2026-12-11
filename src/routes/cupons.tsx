import { createFileRoute } from '@tanstack/react-router';

// `q` opcional: o link para /cupons sem busca fica /cupons, sem "?q=".
export const Route = createFileRoute('/cupons')({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === 'string' && search.q ? search.q : undefined,
  }),
});
