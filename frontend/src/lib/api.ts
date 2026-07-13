import type { ErrorResponse } from '../types/auth'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

function readErrorMessage(data: unknown) {
  if (typeof data !== 'object' || data === null || !('error' in data)) {
    return null
  }

  const errorResponse = data as ErrorResponse
  return typeof errorResponse.error === 'string' ? errorResponse.error : null
}

export function apiUrl(path: string) {
  return new URL(path, API_BASE_URL).toString()
}

export async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(apiUrl(path), {
    ...init,
    headers,
  })

  const text = await response.text()
  let data: unknown = {}

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error('Server returned invalid JSON.')
    }
  }

  if (!response.ok) {
    throw new Error(readErrorMessage(data) ?? `Request failed with status ${response.status}`)
  }

  return data as T
}
