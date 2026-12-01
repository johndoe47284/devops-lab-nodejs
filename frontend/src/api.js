/**
 * Single entry point to the TaskFlow API. Every request goes through here so
 * errors look the same everywhere: the API answers { error: true, message }
 * and that message is what the interface shows.
 */
export async function api (path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  if (res.status === 204) return null

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(data?.message ?? `Request failed (HTTP ${res.status})`)
    error.status = res.status
    throw error
  }
  return data
}
