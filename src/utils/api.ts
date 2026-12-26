// Holds the bearer token strictly in JS memory (never localStorage/sessionStorage).
let memoryToken: string | null = null;

export function setAccessToken(token: string | null): void {
  memoryToken = token;
}

export function getAccessToken(): string | null {
  return memoryToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T = unknown>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    formData?: FormData;
    confirmPhrase?: string;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'LuxoraWeb',
  };
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }
  if (options.confirmPhrase) {
    headers['X-Confirm-Phrase'] = options.confirmPhrase;
  }
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.',
      res.status
    );
  }
  return data as T;
}
