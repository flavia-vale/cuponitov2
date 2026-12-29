// Formato de pedido e resposta das funções de api/. O worker/index.ts monta os dois.
export interface ApiRequest {
  method: string
  headers: Record<string, string | undefined>
  body?: any
  /** Texto de um arquivo publicado junto com o site. */
  asset(path: string): Promise<string>
  /** Mantém a função viva até a promessa terminar, mesmo depois da resposta. */
  waitUntil?(promise: Promise<unknown>): void
}

export interface ApiResponse {
  setHeader(name: string, value: string): void
  status(code: number): ApiResponse
  json(data: unknown): void
  send(body: string): void
  end(): void
}
