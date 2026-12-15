export class ApiError extends Error {
  constructor(public status: number, message: string, public fieldErrors?: Record<string, string>) {
    super(message)
  }
}

const BASE = import.meta.env.VITE_API_BASE ?? ''

/** window.confirm is blocked inside some embedded previews; there we proceed directly. */
export function confirmAction(msg: string) {
  if (import.meta.env.VITE_DEMO === '1') return true
  return window.confirm(msg)
}

export const DEMO = import.meta.env.VITE_DEMO === '1'

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init
  if (DEMO) {
    const { demoApi } = await import('./demoApi')
    return demoApi<T>(path, init.method ?? 'GET', json)
  }
  let res: Response
  try {
    res = await fetch(BASE + path, {
      credentials: 'include',
      headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : init.body,
      ...rest,
    })
  } catch {
    throw new ApiError(0, 'We could not reach the server. Please check your connection and try again.')
  }
  if (res.status === 204) return undefined as T
  const text = await res.text()
  const data = text ? safeJson(text) : undefined
  if (!res.ok) {
    const d = (data ?? {}) as { message?: string; fieldErrors?: Record<string, string> }
    throw new ApiError(res.status, d.message ?? 'Something went wrong. Please try again.', d.fieldErrors)
  }
  return data as T
}

function safeJson(t: string) {
  try { return JSON.parse(t) } catch { return undefined }
}
