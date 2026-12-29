import { validRows, type Row } from '../domain/orders'

// Carry only product choices to the account host. Never include the order
// draft, address fields, session information or a client-calculated price.
export function packSelection(rows: Row[]): string {
  return rows.map(({ id, size, n }) => [id, size, n].join('.')).join('~')
}

export function unpackSelection(value: string): Row[] {
  if (!value || value.length > 1024) return []
  const items: Row[] = []
  for (const piece of value.split('~')) {
    const parts = piece.split('.')
    if (parts.length !== 3 || !/^[1-9]\d*$/.test(parts[2])) return []
    items.push({ id: parts[0], size: parts[1], n: Number(parts[2]) })
  }
  return validRows(items) ? items : []
}
