/** Calls one of our API routes. Throws an Error whose message can be shown as is. */
export async function api<T>(path: string, options?: { method?: 'POST' | 'PATCH'; body?: unknown }): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      method: options?.method ?? 'GET',
      headers: options?.body ? { 'Content-Type': 'application/json' } : undefined,
      body: options?.body ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error ?? 'Something went wrong. Try again.')
  return data as T
}
