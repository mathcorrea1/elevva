import { ApiError } from './errors';

/** Gateway HTML, truncated JSON and empty bodies never confirm a write. No response body is echoed. */
export async function readJson(response: Response, allowNoContent = false): Promise<any> {
  if (allowNoContent && response.status === 204) return null;
  try {
    const text = await response.text();
    if (!text.trim()) throw new Error('empty');
    return JSON.parse(text);
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    const status = response.ok ? 502 : response.status;
    const message =
      status === 429
        ? 'Muitas solicitações. Aguarde um pouco e tente novamente.'
        : status === 401
          ? 'Sua sessão expirou. Entre novamente.'
          : status >= 500
            ? 'O serviço está temporariamente indisponível. Nenhuma gravação ou envio foi confirmado. Tente novamente.'
            : 'O servidor não confirmou esta operação. Confira a conexão e tente novamente.';
    throw new ApiError(status, message);
  }
}
