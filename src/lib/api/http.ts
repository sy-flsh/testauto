const DEFAULT_API_BASE_URL = 'http://localhost:4000/api'

function normalizeBaseUrl(value?: string) {
  return (value?.trim() || DEFAULT_API_BASE_URL).replace(/\/$/, '')
}

export function getApiBaseUrl() {
  return normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL)
}

function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${getApiBaseUrl()}${normalizedPath}`
}

async function readErrorPayload(response: Response) {
  const contentType = response.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }

  try {
    return await response.text()
  } catch {
    return null
  }
}

function resolveErrorMessage(payload: unknown, fallback: string) {
  if (typeof payload === 'string' && payload.trim()) {
    return payload
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>
    const message = record.message
    if (typeof message === 'string' && message.trim()) return message

    const error = record.error
    if (typeof error === 'string' && error.trim()) return error
  }

  return fallback
}

export class ApiError extends Error {
  status: number
  payload: unknown

  constructor(status: number, payload: unknown, fallbackMessage: string) {
    super(resolveErrorMessage(payload, fallbackMessage))
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  })

  const payload = await readErrorPayload(response)

  if (!response.ok) {
    throw new ApiError(response.status, payload, `API 요청에 실패했습니다. (${response.status})`)
  }

  return payload as T
}
