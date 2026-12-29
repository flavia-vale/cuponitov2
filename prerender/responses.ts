// Respostas simples, usadas pelo gerador das páginas e pelo Worker.

export function movedPermanently(location: string): Response {
  return new Response(null, {
    status: 301,
    headers: { Location: location, 'Cache-Control': 'public, max-age=86400' },
  });
}

export function temporarilyUnavailable(): Response {
  return new Response('Serviço temporariamente indisponível.', {
    status: 503,
    headers: { 'Retry-After': '120', 'Cache-Control': 'no-store' },
  });
}

/** `decodeURIComponent` lança em `%` malformado — e erro no middleware vira 500. */
export function safeDecode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
