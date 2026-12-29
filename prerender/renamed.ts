/**
 * Páginas de nicho de 22/10 (escritas sem dados de busca) renomeadas em 23/10
 * pela migration 20261023150000. Só vale quando a página antiga não existe mais:
 * antes da migration rodar, o endereço antigo continua respondendo normalmente.
 */
export const RENAMED_GROUP_PAGES: Record<string, string> = {
  '/grupo-whatsapp/tecnologia': '/grupo-whatsapp/celular',
  '/grupo-whatsapp/bebes': '/ofertas/fraldas',
  '/grupo-whatsapp/salao-de-beleza': '/grupo-whatsapp/manicure',
  '/grupo-whatsapp/festas': '/blog/decoracao-de-ano-novo-simples-e-barata',
};
