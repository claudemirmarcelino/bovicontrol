export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', 'Bearer '+token);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  const forwardAbort = () => controller.abort();
  if (options.signal?.aborted) controller.abort();
  options.signal?.addEventListener('abort', forwardAbort);
  try {
    const response = await fetch(API_URL + path, { ...options, headers, signal: controller.signal });
    const body = await response.text();
    let parsed: any = null;
    if (body) { try { parsed = JSON.parse(body); } catch { parsed = null; } }
    if (!response.ok) {
      throw new ApiError(response.status, parsed?.message || (response.status === 401 ? 'Sessão inválida ou credenciais incorretas.' : 'Não foi possível concluir a operação (' + response.status + ').'));
    }
    return parsed as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (controller.signal.aborted) throw new ApiError(0, 'A requisição foi cancelada ou demorou demais.');
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Confira a URL da API e se o backend está iniciado.');
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
export type User = { id: number; username: string; email: string; nome: string };
export type AuthResult = { token: string; expiresAt: string; user: User };
export type Animal = { id:number; brinco:string; dataNascimento:string; especie:string; raca:string; peso:number|null; loteId:number|null; loteNome:string|null; fotoBase64:string|null };
export type AnimalInput = Omit<Animal,'id'|'loteNome'>;

export type Lote = {id:number;nome:string;localizacao:string|null;capacidade:number|null;quantidadeAnimais:number};
export type LoteInput = Omit<Lote,'id'|'quantidadeAnimais'>;
export type Evento = {id:number;tipo:string;data:string;descricao:string|null;animalId:number|null;animalBrinco:string|null;loteId:number|null;loteNome:string|null};
export type EventoInput = Omit<Evento,'id'|'animalBrinco'|'loteNome'>;
