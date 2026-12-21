/**
 * Copia sem nunca interromper o clique. Dentro de alguns aplicativos (o navegador embutido do
 * Instagram, por exemplo) `navigator.clipboard` não existe ou recusa: chamado direto, o erro
 * parava a função antes de abrir a loja e a venda se perdia.
 */
export function copyText(text: string): void {
  try {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
      return;
    }
  } catch {
    // segue para o modo antigo
  }
  legacyCopy(text);
}

function legacyCopy(text: string): void {
  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    document.execCommand('copy');
    field.remove();
  } catch {
    // Sem como copiar: o código continua visível na página.
  }
}
