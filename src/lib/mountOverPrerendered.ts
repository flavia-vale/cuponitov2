import type { QueryClient } from '@tanstack/react-query';

/** Prazo da troca: passou disto, a página do React aparece mesmo com alguma leitura pendente. */
const SWAP_TIMEOUT_MS = 2500;
const CHECK_EVERY_MS = 50;
/** Leituras em sequência (loja → cupons dela): só vale "pronto" se ficar parado por alguns instantes. */
const QUIET_CHECKS = 3;

/**
 * A página chega do servidor com o conteúdo pronto (`.pr`). Se o React montasse direto em `#root`,
 * esse conteúdo sumiria e daria lugar aos quadros cinza de carregamento até o banco responder.
 * Aqui ele monta ao lado, invisível, e só toma o lugar quando já tem o que mostrar. Até lá os
 * links do HTML do servidor funcionam. Página sem conteúdo do servidor monta direto, como sempre.
 */
export function mountOverPrerendered(root: HTMLElement, queryClient: QueryClient, render: (container: HTMLElement) => void): void {
  if (!root.querySelector('.pr')) {
    render(root);
    return;
  }

  const container = document.createElement('div');
  container.setAttribute('aria-hidden', 'true');
  // Com largura real (carrossel mede o espaço), mas sem ocupar altura nem receber foco ou clique.
  container.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:0;overflow:hidden;visibility:hidden';
  root.after(container);
  render(container);

  const startedAt = Date.now();
  let quiet = 0;
  const timer = setInterval(() => {
    const ready = container.childElementCount > 0 && queryClient.isFetching() === 0;
    quiet = ready ? quiet + 1 : 0;
    if (quiet < QUIET_CHECKS && Date.now() - startedAt < SWAP_TIMEOUT_MS) return;
    if (container.childElementCount === 0) return;
    clearInterval(timer);
    root.remove();
    container.removeAttribute('style');
    container.removeAttribute('aria-hidden');
    container.id = 'root';
  }, CHECK_EVERY_MS);
}
