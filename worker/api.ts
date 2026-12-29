// Adapta as funções de api/ (pedido/resposta no estilo Node) ao Request/Response do Worker.
import type { ApiRequest, ApiResponse } from '../api/_http';

export type ApiHandler = (req: ApiRequest, res: ApiResponse) => unknown;

export async function runApi(
  handler: ApiHandler,
  request: Request,
  extras: Pick<ApiRequest, 'asset' | 'waitUntil'>
): Promise<Response> {
  const headers = new Headers();
  let status = 200;
  let body: string | null = null;
  const res: ApiResponse = {
    setHeader: (name, value) => headers.set(name, value),
    status(code) {
      status = code;
      return res;
    },
    json(data) {
      headers.set('Content-Type', 'application/json; charset=utf-8');
      body = JSON.stringify(data);
    },
    send(text) {
      body = text;
    },
    end() {},
  };

  const text = request.method === 'GET' || request.method === 'HEAD' ? '' : await request.text();
  let parsed: unknown;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
  }

  try {
    await handler({ method: request.method, headers: Object.fromEntries(request.headers), body: parsed, ...extras }, res);
  } catch (error) {
    console.error('api', new URL(request.url).pathname, error);
    return new Response('Erro interno.', { status: 500 });
  }
  return new Response(status === 204 ? null : body, { status, headers });
}
