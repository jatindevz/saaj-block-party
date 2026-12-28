export const KEY = 'saaj:collection',
  WISH = 'saaj:saved',
  HISTORY = 'saaj:recent',
  ORDERS = 'saaj:demo'
export function read(k: string) {
  try {
    const v = JSON.parse(localStorage.getItem(k) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
export function write(k: string, data: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
