import type { CustomerRepository } from '../../application/customer'
import type { Order } from '../../domain/orders'

type StoredOrder = Omit<Order, 'items'> & { items: string }

function unpack(row: StoredOrder): Order {
  return { ...row, items: JSON.parse(row.items) }
}

export function d1Customers(db: D1Database): CustomerRepository {
  return {
    async load(owner) {
      const [history, saved] = await db.batch<StoredOrder | { product: string }>([
        db
          .prepare(
            'SELECT id,created,items,total,delivery,cancelled FROM demo_orders WHERE owner=? ORDER BY created DESC LIMIT 100',
          )
          .bind(owner),
        db.prepare('SELECT product FROM wishlist WHERE owner=? ORDER BY saved DESC').bind(owner),
      ])
      return {
        saved: saved.results.map((row) => (row as { product: string }).product),
        orders: history.results.map((row) => unpack(row as StoredOrder)),
      }
    },
    async saveOrder(owner, order) {
      // Retry with the same owner and id returns the original order.
      const [, stored] = await db.batch<StoredOrder>([
        db
          .prepare(
            'INSERT OR IGNORE INTO demo_orders (owner,id,created,items,total,delivery) VALUES(?,?,?,?,?,?)',
          )
          .bind(
            owner,
            order.id,
            order.created,
            JSON.stringify(order.items),
            order.total,
            order.delivery,
          ),
        db
          .prepare(
            'SELECT id,created,items,total,delivery,cancelled FROM demo_orders WHERE owner=? AND id=?',
          )
          .bind(owner, order.id),
      ])
      return unpack(stored.results[0])
    },
    async setSaved(owner, id, saved) {
      const statement = saved
        ? db
            .prepare('INSERT OR IGNORE INTO wishlist (owner,product,saved) VALUES (?,?,?)')
            .bind(owner, id, Date.now())
        : db.prepare('DELETE FROM wishlist WHERE owner=? AND product=?').bind(owner, id)
      await statement.run()
    },
    async cancelOrder(owner, id) {
      const result = await db
        .prepare('UPDATE demo_orders SET cancelled=? WHERE owner=? AND id=? AND cancelled IS NULL')
        .bind(Date.now(), owner, id)
        .run()
      return result.meta.changes > 0
    },
  }
}
