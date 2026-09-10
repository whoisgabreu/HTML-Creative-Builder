export const API = import.meta.env.VITE_API_URL || ''

export function getToken(): string | null {
  return localStorage.getItem('hcb_token')
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('hcb_token', token)
  else localStorage.removeItem('hcb_token')
}

function extractDetail(body: unknown): string {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((d) => {
          if (d && typeof d === 'object' && 'msg' in d) return String((d as { msg: unknown }).msg)
          return String(d)
        })
        .join('; ')
    }
  }
  return ''
}

function redirectToLoginIfNeeded(): boolean {
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
    window.location.href = '/login'
    return true
  }
  return false
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API}${path}`, { ...options, headers })

  if (res.status === 401) {
    setToken(null)
    redirectToLoginIfNeeded()
    throw new Error('Não autenticado')
  }

  if (!res.ok) {
    let detail = `Erro ${res.status}`
    try {
      const body = await res.json()
      detail = extractDetail(body) || detail
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }

  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export async function apiFetchBlob(path: string, options: RequestInit = {}): Promise<Blob> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API}${path}`, { ...options, headers })

  if (res.status === 401) {
    setToken(null)
    redirectToLoginIfNeeded()
    throw new Error('Não autenticado')
  }

  if (!res.ok) {
    let detail = `Erro ${res.status}`
    try {
      const body = await res.json()
      detail = extractDetail(body) || detail
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }

  return res.blob()
}

export async function apiUpload(path: string, formData: FormData): Promise<{ url: string } & Record<string, unknown>> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API}${path}`, { method: 'POST', body: formData, headers })

  if (res.status === 401) {
    setToken(null)
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.href = '/login'
    }
    throw new Error('Não autenticado')
  }

  if (!res.ok) {
    let detail = `Erro ${res.status}`
    try {
      const body = await res.json()
      detail = typeof body.detail === 'string' ? body.detail : detail
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }

  return res.json()
}
