import type { Customer, Order } from '../../domain/orders'

export async function fetchCustomer(): Promise<Customer | null> {
  const res = await fetch('/api/customer', { cache: 'no-store' })
  if (!res.ok) throw Error('Unable to load customer')
  return res.json()
}

export async function post(payload: object) {
  const res = await fetch('/api/customer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-saaj-store': '1' },
    body: JSON.stringify(payload),
  })
  const value = (await res.json().catch(() => null)) as { error?: string; order: Order } | null
  if (!res.ok || !value) throw Error(value?.error || 'We could not save your changes. Try again.')
  return value
}
export const accountSite = process.env.NEXT_PUBLIC_SAAJ_ACCOUNTS || ''
export const signin = (path: string) =>
  accountSite + '/signin-with-chatgpt?return_to=' + encodeURIComponent(path)
